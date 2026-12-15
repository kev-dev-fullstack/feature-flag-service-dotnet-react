using Core.Domain;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence;

public sealed class FeatureFlagDbContext(DbContextOptions<FeatureFlagDbContext> options)
    : DbContext(options)
{
    public DbSet<FeatureFlag> FeatureFlags => Set<FeatureFlag>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var featureFlag = modelBuilder.Entity<FeatureFlag>();
        featureFlag.HasKey(flag => flag.Id);
        featureFlag.Property(flag => flag.Key).HasMaxLength(100).IsRequired();
        featureFlag.HasIndex(flag => flag.Key).IsUnique();
        featureFlag.Property(flag => flag.Name).HasMaxLength(200).IsRequired();
        featureFlag.Property(flag => flag.Description).HasMaxLength(1000);
        featureFlag.Property(flag => flag.IsEnabled).IsRequired();
        featureFlag.Property(flag => flag.CreatedAtUtc).IsRequired();
        featureFlag.Property(flag => flag.UpdatedAtUtc).IsRequired();
    }
}