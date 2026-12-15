using Core.Domain;

namespace Core.Application.FeatureFlags;

internal static class FeatureFlagMapping
{
    public static FeatureFlagDto ToDto(this FeatureFlag featureFlag) => new(
        featureFlag.Id,
        featureFlag.Key,
        featureFlag.Name,
        featureFlag.Description,
        featureFlag.IsEnabled,
        featureFlag.CreatedAtUtc,
        featureFlag.UpdatedAtUtc);
}