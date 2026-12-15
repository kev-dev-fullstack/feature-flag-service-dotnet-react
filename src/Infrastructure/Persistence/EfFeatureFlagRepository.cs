using Core.Application.FeatureFlags;
using Core.Domain;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence;

public sealed class EfFeatureFlagRepository(FeatureFlagDbContext dbContext) : IFeatureFlagRepository
{
    public async Task<IReadOnlyList<FeatureFlag>> GetAllAsync(CancellationToken cancellationToken) =>
        await dbContext.FeatureFlags
            .AsNoTracking()
            .OrderBy(featureFlag => featureFlag.Key)
            .ToListAsync(cancellationToken);

    public Task<FeatureFlag?> GetByKeyAsync(string key, CancellationToken cancellationToken) =>
        dbContext.FeatureFlags
            .AsNoTracking()
            .SingleOrDefaultAsync(featureFlag => featureFlag.Key == key.Trim().ToLowerInvariant(), cancellationToken);

    public async Task AddAsync(FeatureFlag featureFlag, CancellationToken cancellationToken)
    {
        var keyAlreadyExists = await dbContext.FeatureFlags
            .AnyAsync(existing => existing.Key == featureFlag.Key, cancellationToken);
        if (keyAlreadyExists)
        {
            throw new FeatureFlagAlreadyExistsException(featureFlag.Key);
        }

        await dbContext.FeatureFlags.AddAsync(featureFlag, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(FeatureFlag featureFlag, CancellationToken cancellationToken)
    {
        dbContext.FeatureFlags.Update(featureFlag);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

}