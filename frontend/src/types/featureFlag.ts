export interface FeatureFlagDto {
  id: string
  key: string
  name: string
  description: string | null
  isEnabled: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export function isFeatureFlagDto(value: unknown): value is FeatureFlagDto {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>
  return typeof candidate.id === 'string'
    && typeof candidate.key === 'string'
    && typeof candidate.name === 'string'
    && (typeof candidate.description === 'string' || candidate.description === null)
    && typeof candidate.isEnabled === 'boolean'
    && typeof candidate.createdAtUtc === 'string'
    && typeof candidate.updatedAtUtc === 'string'
}