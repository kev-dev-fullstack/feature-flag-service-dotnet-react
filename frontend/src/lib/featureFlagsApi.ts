import { isFeatureFlagDto } from '../types/featureFlag'
import type { FeatureFlagDto } from '../types/featureFlag'

export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function throwForResponse(response: Response): Promise<void> {
  if (response.ok) {
    return
  }

  let message = `Request failed (${response.status})`
  try {
    const payload: unknown = await response.json()
    if (typeof payload === 'object' && payload !== null) {
      const problem = payload as Record<string, unknown>
      if (typeof problem.detail === 'string') message = problem.detail
      else if (typeof problem.title === 'string') message = problem.title
    }
  } catch {
    // Keep the status-based message when the response has no JSON body.
  }

  throw new ApiError(message, response.status)
}

export async function getFeatureFlags(signal: AbortSignal): Promise<FeatureFlagDto[]> {
  const response = await fetch('/api/feature-flags', { signal })
  await throwForResponse(response)

  const payload: unknown = await response.json()
  if (!Array.isArray(payload) || !payload.every(isFeatureFlagDto)) {
    throw new ApiError('The API returned feature flags in an unexpected format.')
  }

  return payload
}

export async function setFeatureFlagEnabled(key: string, isEnabled: boolean): Promise<FeatureFlagDto> {
  const response = await fetch(`/api/feature-flags/${encodeURIComponent(key)}/enabled`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isEnabled }),
  })
  await throwForResponse(response)

  const payload: unknown = await response.json()
  if (!isFeatureFlagDto(payload)) {
    throw new ApiError('The API returned a feature flag in an unexpected format.')
  }

  return payload
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'The request could not be completed. Check the API connection and try again.'
}