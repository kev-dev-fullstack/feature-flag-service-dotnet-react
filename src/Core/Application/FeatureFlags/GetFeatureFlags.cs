using MediatR;

namespace Core.Application.FeatureFlags;

public sealed record GetFeatureFlagsQuery : IRequest<IReadOnlyList<FeatureFlagDto>>;

public sealed class GetFeatureFlagsHandler(IFeatureFlagRepository repository)
    : IRequestHandler<GetFeatureFlagsQuery, IReadOnlyList<FeatureFlagDto>>
{
    public async Task<IReadOnlyList<FeatureFlagDto>> Handle(
        GetFeatureFlagsQuery request,
        CancellationToken cancellationToken)
    {
        var featureFlags = await repository.GetAllAsync(cancellationToken);
        return featureFlags.Select(featureFlag => featureFlag.ToDto()).ToArray();
    }
}