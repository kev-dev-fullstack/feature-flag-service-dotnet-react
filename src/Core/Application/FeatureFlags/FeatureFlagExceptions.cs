namespace Core.Application.FeatureFlags;

public sealed class FeatureFlagNotFoundException(string key)
    : Exception($"Feature flag '{key}' was not found.")
{
    public string Key { get; } = key;
}

public sealed class FeatureFlagAlreadyExistsException(string key)
    : Exception($"Feature flag '{key}' already exists.")
{
    public string Key { get; } = key;
}