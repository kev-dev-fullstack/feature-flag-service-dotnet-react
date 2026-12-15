import { useEffect, useState } from 'react'
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr'
import { errorMessage, getFeatureFlags, setFeatureFlagEnabled } from '../lib/featureFlagsApi'
import { isFeatureFlagDto } from '../types/featureFlag'
import type { FeatureFlagDto } from '../types/featureFlag'

type SignalRState = 'connecting' | 'connected' | 'reconnecting' | 'offline'

export function useFeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlagDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [signalRState, setSignalRState] = useState<SignalRState>('connecting')
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(() => new Set())
  const [reloadVersion, setReloadVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    void getFeatureFlags(controller.signal)
      .then(setFlags)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [reloadVersion])

  useEffect(() => {
    let isDisposed = false
    let retryTimer: number | undefined
    const connection = new HubConnectionBuilder()
      .withUrl('/hubs/feature-flags')
      .withAutomaticReconnect([0, 2_000, 10_000, 30_000])
      .configureLogging(LogLevel.Warning)
      .build()

    const handleChange = (value: unknown) => {
      if (!isFeatureFlagDto(value)) return
      setFlags((current) => {
        const exists = current.some((flag) => flag.id === value.id)
        const updated = exists
          ? current.map((flag) => flag.id === value.id ? value : flag)
          : [...current, value]
        return updated.sort((left, right) => left.key.localeCompare(right.key))
      })
    }

    const scheduleRetry = () => {
      if (isDisposed) return
      window.clearTimeout(retryTimer)
      retryTimer = window.setTimeout(() => { void connect() }, 5_000)
    }

    const connect = async () => {
      if (isDisposed) return
      setSignalRState('connecting')
      try {
        await connection.start()
        if (!isDisposed) setSignalRState('connected')
      } catch {
        if (!isDisposed) {
          setSignalRState('offline')
          scheduleRetry()
        }
      }
    }

    connection.on('FeatureFlagChanged', handleChange)
    connection.onreconnecting(() => setSignalRState('reconnecting'))
    connection.onreconnected(() => setSignalRState('connected'))
    connection.onclose(() => {
      if (!isDisposed) {
        setSignalRState('offline')
        scheduleRetry()
      }
    })
    void connect()

    return () => {
      isDisposed = true
      window.clearTimeout(retryTimer)
      connection.off('FeatureFlagChanged', handleChange)
      void connection.stop()
    }
  }, [])

  const refresh = () => {
    setError(null)
    setIsLoading(true)
    setReloadVersion((version) => version + 1)
  }

  const setEnabled = async (key: string, isEnabled: boolean) => {
    const previous = flags.find((flag) => flag.key === key)
    if (!previous || pendingKeys.has(key)) return

    setError(null)
    setPendingKeys((current) => new Set(current).add(key))
    setFlags((current) => current.map((flag) => flag.key === key ? { ...flag, isEnabled } : flag))

    try {
      const savedFlag = await setFeatureFlagEnabled(key, isEnabled)
      setFlags((current) => current.map((flag) => flag.key === key ? savedFlag : flag))
    } catch (requestError: unknown) {
      setFlags((current) => current.map((flag) => flag.key === key ? { ...flag, isEnabled: previous.isEnabled } : flag))
      setError(errorMessage(requestError))
    } finally {
      setPendingKeys((current) => {
        const next = new Set(current)
        next.delete(key)
        return next
      })
    }
  }

  return { flags, isLoading, error, signalRState, pendingKeys, refresh, setEnabled }
}