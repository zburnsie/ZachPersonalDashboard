using Microsoft.EntityFrameworkCore;
using PersonalDashboard.API.Models.Entities;

namespace PersonalDashboard.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<JournalEntry> JournalEntries => Set<JournalEntry>();
    public DbSet<Goal> Goals => Set<Goal>();
    public DbSet<Milestone> Milestones => Set<Milestone>();
    public DbSet<BasketballGame> BasketballGames => Set<BasketballGame>();
    public DbSet<WhoopToken> WhoopTokens => Set<WhoopToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<JournalEntry>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Tags)
                .HasColumnType("text[]");
        });

        modelBuilder.Entity<Goal>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasMany(e => e.Milestones)
                .WithOne(m => m.Goal)
                .HasForeignKey(m => m.GoalId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<BasketballGame>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.OwnsOne(e => e.Stats);
        });
    }
}
