using Core.Domain;
using MediatR;

namespace Core.Application.FeatureFlags;

public sealed record CreateFeatureFlagCommand(string Key, string Name, string? Description)
    : IRequest<FeatureFlagDto>;

public sealed class CreateFeatureFlagHandler(
    IFeatureFlagRepository repository,
    IPublisher publisher)
    : IRequestHandler<CreateFeatureFlagCommand, FeatureFlagDto>
{
    public async Task<FeatureFlagDto> Handle(
        CreateFeatureFlagCommand request,
        CancellationToken cancellationToken)
    {
        var featureFlag = FeatureFlag.Create(request.Key, request.Name, request.Description);
        await repository.AddAsync(featureFlag, cancellationToken);

        var result = featureFlag.ToDto();
        await publisher.Publish(new FeatureFlagChangedNotification(result), cancellationToken);
        return result;
    }
}