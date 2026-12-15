namespace Infrastructure.Configuration;

public sealed class DatabaseOptions
{
    public const string SectionName = "Database";

    public string Name { get; init; } = "FeatureFlags";
}