using Core.Domain;

namespace Core.Application.FeatureFlags;

public interface IFeatureFlagRepository
{
    Task<IReadOnlyList<FeatureFlag>> GetAllAsync(CancellationToken cancellationToken);
    Task<FeatureFlag?> GetByKeyAsync(string key, CancellationToken cancellationToken);
    Task AddAsync(FeatureFlag featureFlag, CancellationToken cancellationToken);
    Task UpdateAsync(FeatureFlag featureFlag, CancellationToken cancellationToken);
}