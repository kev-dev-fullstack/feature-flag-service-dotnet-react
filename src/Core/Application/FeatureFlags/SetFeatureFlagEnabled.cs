using MediatR;

namespace Core.Application.FeatureFlags;

public sealed record SetFeatureFlagEnabledCommand(string Key, bool IsEnabled)
    : IRequest<FeatureFlagDto>;

public sealed class SetFeatureFlagEnabledHandler(
    IFeatureFlagRepository repository,
    IPublisher publisher)
    : IRequestHandler<SetFeatureFlagEnabledCommand, FeatureFlagDto>
{
    public async Task<FeatureFlagDto> Handle(
        SetFeatureFlagEnabledCommand request,
        CancellationToken cancellationToken)
    {
        var featureFlag = await repository.GetByKeyAsync(request.Key, cancellationToken)
            ?? throw new FeatureFlagNotFoundException(request.Key);

        featureFlag.SetEnabled(request.IsEnabled);
        await repository.UpdateAsync(featureFlag, cancellationToken);

        var result = featureFlag.ToDto();
        await publisher.Publish(new FeatureFlagChangedNotification(result), cancellationToken);
        return result;
    }
}