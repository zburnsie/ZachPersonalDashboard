using System.ServiceModel.Syndication;
using System.Text.RegularExpressions;
using System.Xml;

namespace PersonalDashboard.API.Services.Letterboxd;

// Letterboxd doesn't have a public API, so we use their RSS feeds
public class LetterboxdService(IConfiguration config, IHttpClientFactory httpClientFactory)
{
    private string Username => config["Letterboxd:Username"] ?? throw new InvalidOperationException("Letterboxd:Username not configured");

    public async Task<object> GetDiaryAsync(int count = 20)
    {
        var feed = await FetchRssAsync($"https://letterboxd.com/{Username}/rss/");
        var entries = feed.Items.Take(count).Select(item => new
        {
            Title = item.Title.Text,
            Link = item.Links.FirstOrDefault()?.Uri.ToString(),
            Published = item.PublishDate.UtcDateTime,
            Summary = StripHtml(item.Summary?.Text ?? string.Empty),
            Rating = ExtractRating(item),
            FilmYear = ExtractFilmYear(item)
        });

        return entries;
    }

    public async Task<object> GetWatchlistAsync()
    {
        var feed = await FetchRssAsync($"https://letterboxd.com/{Username}/watchlist/rss/");
        var entries = feed.Items.Select(item => new
        {
            Title = item.Title.Text,
            Link = item.Links.FirstOrDefault()?.Uri.ToString(),
            FilmYear = ExtractFilmYear(item)
        });

        return entries;
    }

    public async Task<object> GetStatsAsync()
    {
        var feed = await FetchRssAsync($"https://letterboxd.com/{Username}/rss/");
        var items = feed.Items.ToList();

        return new
        {
            TotalFilmsLogged = items.Count,
            MostRecentFilm = items.FirstOrDefault()?.Title.Text,
            AverageRating = items
                .Select(ExtractRating)
                .Where(r => r.HasValue)
                .Select(r => r!.Value)
                .DefaultIfEmpty(0)
                .Average()
        };
    }

    private async Task<SyndicationFeed> FetchRssAsync(string url)
    {
        var client = httpClientFactory.CreateClient();
        var content = await client.GetStringAsync(url);

        using var reader = XmlReader.Create(new StringReader(content));
        return SyndicationFeed.Load(reader);
    }

    private static string StripHtml(string html) =>
        Regex.Replace(html, "<.*?>", string.Empty).Trim();

    private static double? ExtractRating(SyndicationItem item)
    {
        // Letterboxd encodes rating as ★ characters in the title
        var title = item.Title.Text;
        var stars = title.Count(c => c == '★');
        var halfStar = title.Contains('½') ? 0.5 : 0;
        return stars > 0 ? stars + halfStar : null;
    }

    private static int? ExtractFilmYear(SyndicationItem item)
    {
        var match = Regex.Match(item.Title.Text, @"\((\d{4})\)");
        return match.Success ? int.Parse(match.Groups[1].Value) : null;
    }
}
