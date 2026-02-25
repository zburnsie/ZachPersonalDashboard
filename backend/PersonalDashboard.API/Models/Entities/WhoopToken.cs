namespace PersonalDashboard.API.Models.Entities;

public class WhoopToken
{
    public int Id { get; set; }
    public string AccessToken { get; set; } = "";
    public string? RefreshToken { get; set; }
    public DateTime ExpiresAt { get; set; }
}
