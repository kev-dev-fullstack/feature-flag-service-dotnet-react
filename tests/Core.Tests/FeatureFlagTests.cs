using Core.Domain;
using Xunit;

namespace Core.Tests;

public sealed class FeatureFlagTests
{
    [Fact]
    public void Create_NormalizesKeyAndStartsDisabled()
    {
        var featureFlag = FeatureFlag.Create(" New-Checkout ", "New checkout", "Updated checkout flow");

        Assert.Equal("new-checkout", featureFlag.Key);
        Assert.Equal("New checkout", featureFlag.Name);
        Assert.False(featureFlag.IsEnabled);
        Assert.Equal(featureFlag.CreatedAtUtc, featureFlag.UpdatedAtUtc);
    }

    [Theory]
    [InlineData("")]
    [InlineData("contains spaces")]
    [InlineData("invalid/key")]
    public void Create_RejectsInvalidKeys(string key)
    {
        Assert.Throws<ArgumentException>(() => FeatureFlag.Create(key, "Flag", null));
    }

    [Fact]
    public void Create_RejectsBlankName()
    {
        Assert.Throws<ArgumentException>(() => FeatureFlag.Create("valid-key", "  ", null));
    }

    [Fact]
    public void SetEnabled_ChangesTheFlagState()
    {
        var featureFlag = FeatureFlag.Create("new-checkout", "New checkout", null);

        featureFlag.SetEnabled(true);

        Assert.True(featureFlag.IsEnabled);
    }
}