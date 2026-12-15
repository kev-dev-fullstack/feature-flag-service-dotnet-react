using MediatR;

namespace Core.Application.FeatureFlags;

public sealed record FeatureFlagChangedNotification(FeatureFlagDto FeatureFlag) : INotification;