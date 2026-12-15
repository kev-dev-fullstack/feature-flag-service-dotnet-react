namespace Core.Domain;

public sealed class FeatureFlag
{
    private FeatureFlag()
    {
    }

    public Guid Id { get; private set; }
    public string Key { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public bool IsEnabled { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; private set; }
    public DateTimeOffset UpdatedAtUtc { get; private set; }

    public static FeatureFlag Create(string key, string name, string? description)
    {
        var normalizedKey = key.Trim().ToLowerInvariant();
        if (normalizedKey.Length is < 1 or > 100 || normalizedKey.Any(character =>
                !(char.IsAsciiLetterOrDigit(character) || character is '.' or '-' or '_')))
        {
            throw new ArgumentException("Key must be 1-100 characters and contain only letters, digits, '.', '-' or '_'.", nameof(key));
        }

        var normalizedName = name.Trim();
        if (normalizedName.Length is < 1 or > 200)
        {
            throw new ArgumentException("Name must be between 1 and 200 characters.", nameof(name));
        }

        if (description?.Length > 1000)
        {
            throw new ArgumentException("Description cannot exceed 1000 characters.", nameof(description));
        }

        var now = DateTimeOffset.UtcNow;
        return new FeatureFlag
        {
            Id = Guid.NewGuid(),
            Key = normalizedKey,
            Name = normalizedName,
            Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim(),
            IsEnabled = false,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };
    }

    public void SetEnabled(bool isEnabled)
    {
        if (IsEnabled == isEnabled)
        {
            return;
        }

        IsEnabled = isEnabled;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public FeatureFlag Copy() => new()
    {
        Id = Id,
        Key = Key,
        Name = Name,
        Description = Description,
        IsEnabled = IsEnabled,
        CreatedAtUtc = CreatedAtUtc,
        UpdatedAtUtc = UpdatedAtUtc
    };
}