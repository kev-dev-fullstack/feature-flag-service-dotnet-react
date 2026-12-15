import { useState } from 'react'
import { Activity, Check, Flag, LayoutDashboard, LoaderCircle, RefreshCw, Search, SlidersHorizontal } from 'lucide-react'
import { useFeatureFlags } from './hooks/useFeatureFlags'

type FlagFilter = 'all' | 'enabled' | 'disabled'

const environmentName = import.meta.env.VITE_FEATURE_FLAG_ENVIRONMENT || 'Local'

function App() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FlagFilter>('all')
  const { flags, isLoading, error, signalRState, pendingKeys, refresh, setEnabled } = useFeatureFlags()
  const enabledCount = flags.filter((flag) => flag.isEnabled).length
  const disabledCount = flags.length - enabledCount
  const normalizedQuery = query.trim().toLowerCase()
  const visibleFlags = flags.filter((flag) => {
    const matchesFilter = filter === 'all' || (filter === 'enabled' && flag.isEnabled) || (filter === 'disabled' && !flag.isEnabled)
    const searchableText = `${flag.key} ${flag.name} ${flag.description ?? ''}`.toLowerCase()
    return matchesFilter && (!normalizedQuery || searchableText.includes(normalizedQuery))
  })

  return (
    <div className="min-h-screen bg-[#f3f5f2] text-[#1d2822]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#173d30] text-white lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
          <div className="flex size-9 items-center justify-center rounded-md bg-[#c9f36a] text-[#173d30]"><Flag size={19} /></div>
          <div><p className="text-sm font-semibold">Switchboard</p><p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50">Control plane</p></div>
        </div>
        <nav aria-label="Main navigation" className="flex-1 px-3 py-7">
          <p className="px-3 pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">Workspace</p>
          <a href="#feature-flags" aria-current="page" className="flex h-10 items-center gap-3 rounded-md bg-white/10 px-3 text-sm font-medium"><LayoutDashboard size={17} />Feature flags<span className="ml-auto size-1.5 rounded-full bg-[#c9f36a]" /></a>
        </nav>
        <div className="border-t border-white/10 p-4"><div className="flex items-center gap-3 rounded-md px-2 py-2"><div className="flex size-8 items-center justify-center rounded-full bg-[#2b5948] text-[11px] font-semibold text-[#d9f5a3]">FF</div><div><p className="text-xs font-medium">Feature platform</p><p className="mt-0.5 font-mono text-[10px] text-white/45">{environmentName}</p></div></div></div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#dfe4de] bg-[#f8faf7]/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-2 text-xs text-[#78837c]"><span className="hidden sm:inline">Workspace</span><span className="hidden sm:inline">/</span><span className="font-medium text-[#29352e]">Feature flags</span></div>
          <div className="flex items-center gap-3 sm:gap-5"><div className="hidden items-center gap-2 text-xs sm:flex"><span className={`size-2 rounded-full ${signalRState === 'connected' ? 'bg-[#4f9b68]' : signalRState === 'reconnecting' ? 'animate-pulse bg-[#d59a3c]' : 'bg-[#9da8a0]'}`} /><span className="text-[#657169]">{signalRState === 'connected' ? 'Live updates on' : signalRState === 'reconnecting' ? 'Reconnecting' : 'Live updates offline'}</span></div><span className="h-5 w-px bg-[#dfe4de]" /><div className="flex size-8 items-center justify-center rounded-full border border-[#cbd5cc] bg-white font-mono text-[10px] font-semibold text-[#42614d]">FF</div></div>
        </header>

        <main id="feature-flags" className="mx-auto max-w-[1440px] px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#718077]"><span className="size-1.5 rounded-full bg-[#8cb85a]" />Release management</div><h1 className="text-[28px] font-semibold leading-tight text-[#1d2b23] sm:text-[32px]">Feature flags</h1><p className="mt-2 text-sm text-[#68766d]">Manage rollout state across your application.</p></div>
            <div className="flex items-center gap-3 self-start rounded-md border border-[#dce3da] bg-white px-3 py-2 sm:self-auto"><span className="flex size-7 items-center justify-center rounded bg-[#edf5e6] text-[#52753b]"><Activity size={15} /></span><div><p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#849087]">Environment</p><p className="mt-0.5 text-xs font-semibold text-[#304337]">{environmentName}</p></div><span className="ml-2 rounded-full bg-[#e5f1d8] px-2 py-1 font-mono text-[9px] uppercase text-[#587b3f]">Active</span></div>
          </div>

          <section aria-label="Feature flag summary" className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryMetric label="Total flags" value={flags.length} detail="Across this environment" accent="neutral" />
            <SummaryMetric label="Enabled" value={enabledCount} detail="Currently serving traffic" accent="green" />
            <SummaryMetric label="Disabled" value={disabledCount} detail="Ready for rollout" accent="orange" />
          </section>

          <section aria-labelledby="flags-heading" className="mt-9">
            <div className="flex flex-col gap-4 border-b border-[#dce3dc] pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div><h2 id="flags-heading" className="text-base font-semibold text-[#29372e]">All flags</h2><p className="mt-1 text-xs text-[#7b877e]">{flags.length} configured {flags.length === 1 ? 'flag' : 'flags'}</p></div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label className="relative block sm:w-[250px]"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8a968d]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search flags" aria-label="Search flags" className="h-9 w-full rounded-md border border-[#d9e0d8] bg-white pl-9 pr-3 text-xs outline-none placeholder:text-[#9ba59d] focus:border-[#7b9d6a] focus:ring-2 focus:ring-[#7b9d6a]/15" /></label>
                <div className="flex h-9 items-center rounded-md border border-[#d9e0d8] bg-white p-0.5" aria-label="Filter flags" role="group">{(['all', 'enabled', 'disabled'] as const).map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`h-8 rounded px-2.5 text-[11px] font-medium capitalize transition ${filter === value ? 'bg-[#e9f0e5] text-[#365c3e]' : 'text-[#77837a] hover:text-[#35493b]'}`}>{value}</button>)}</div>
                <button type="button" onClick={refresh} disabled={isLoading} title="Refresh flags" aria-label="Refresh flags" className="flex size-9 items-center justify-center rounded-md border border-[#d9e0d8] bg-white text-[#607066] transition hover:bg-[#f6f8f5] disabled:cursor-wait disabled:opacity-50"><RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} /></button>
              </div>
            </div>

            {error && <div role="alert" className="mt-4 flex items-start justify-between gap-4 rounded-md border border-[#efc9bd] bg-[#fff8f5] px-4 py-3 text-sm text-[#8d4937]"><p>{error}</p><button type="button" onClick={refresh} className="shrink-0 text-xs font-semibold underline underline-offset-4">Retry</button></div>}

            <div className="mt-4 overflow-hidden rounded-lg border border-[#dce3dc] bg-white">
              <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left">
                <thead className="bg-[#f7f9f6]"><tr className="border-b border-[#e4e9e3]">{['Flag', 'Description', 'Environment', 'State', 'Toggle'].map((heading) => <th key={heading} scope="col" className={`px-4 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.13em] text-[#849087] first:pl-5 last:pr-5 ${heading === 'Toggle' ? 'text-right' : ''}`}>{heading}</th>)}</tr></thead>
                <tbody className="divide-y divide-[#edf0ec]">
                  {isLoading && flags.length === 0 && <LoadingRows />}
                  {visibleFlags.map((flag) => <tr key={flag.id} className="transition-colors hover:bg-[#fbfcfa]">
                    <td className="px-5 py-4"><p className="font-mono text-[11px] font-medium text-[#334b3b]">{flag.key}</p><p className="mt-1 text-[11px] text-[#929c94]">{flag.name}</p></td>
                    <td className="max-w-[320px] px-4 py-4 text-xs leading-5 text-[#68766d]">{flag.description || <span className="italic text-[#a1aaa3]">No description</span>}</td>
                    <td className="px-4 py-4"><span className="inline-flex items-center gap-1.5 rounded border border-[#e0e8da] bg-[#f6f9f2] px-2 py-1 font-mono text-[10px] text-[#52684f]"><span className="size-1.5 rounded-full bg-[#8cb85a]" />{environmentName}</span></td>
                    <td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${flag.isEnabled ? 'text-[#3e8051]' : 'text-[#818b83]'}`}><span className={`size-1.5 rounded-full ${flag.isEnabled ? 'bg-[#63a774]' : 'bg-[#aab2ab]'}`} />{flag.isEnabled ? 'Enabled' : 'Disabled'}</span></td>
                    <td className="px-5 py-4 text-right"><button type="button" role="switch" aria-checked={flag.isEnabled} aria-label={`${flag.isEnabled ? 'Disable' : 'Enable'} ${flag.key}`} disabled={pendingKeys.has(flag.key)} onClick={() => { void setEnabled(flag.key, !flag.isEnabled) }} className={`relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54804f] disabled:cursor-wait disabled:opacity-60 ${flag.isEnabled ? 'border-[#3c7950] bg-[#4c8d5c]' : 'border-[#c8d0c9] bg-[#e8ece8]'}`}><span className={`inline-flex size-[16px] items-center justify-center rounded-full bg-white shadow-sm transition-transform ${flag.isEnabled ? 'translate-x-[20px]' : 'translate-x-[2px]'}`}>{pendingKeys.has(flag.key) && <LoaderCircle size={10} className="animate-spin text-[#55745a]" />}</span></button></td>
                  </tr>)}
                  {!isLoading && visibleFlags.length === 0 && <tr><td colSpan={5} className="px-5 py-16 text-center"><div className="mx-auto flex size-10 items-center justify-center rounded-full bg-[#eff3ed] text-[#718274]">{normalizedQuery || filter !== 'all' ? <Search size={17} /> : <Flag size={17} />}</div><p className="mt-3 text-sm font-medium text-[#425047]">{normalizedQuery || filter !== 'all' ? 'No matching flags' : 'No feature flags yet'}</p><p className="mt-1 text-xs text-[#879188]">{normalizedQuery || filter !== 'all' ? 'Try changing your search or filter.' : 'Flags created through the API will appear here.'}</p>{(normalizedQuery || filter !== 'all') && <button type="button" onClick={() => { setQuery(''); setFilter('all') }} className="mt-3 text-xs font-medium text-[#4f7854] hover:underline">Clear filters</button>}</td></tr>}
                </tbody>
              </table></div>
              <div className="flex min-h-11 items-center justify-between border-t border-[#edf0ec] bg-[#fcfdfb] px-5 text-[10px] text-[#879188]"><span>Showing {visibleFlags.length} of {flags.length} flags</span><span className="hidden items-center gap-1.5 sm:inline-flex"><SlidersHorizontal size={12} />Changes apply immediately</span></div>
            </div>
          </section>
          <footer className="mt-7 flex items-center justify-between text-[10px] text-[#929c94]"><span>Switchboard <span className="mx-1 text-[#c3cbc4]">·</span> Feature management</span><span className="flex items-center gap-1.5"><Check size={12} />API connected when available</span></footer>
        </main>
      </div>
    </div>
  )
}

function SummaryMetric({ label, value, detail, accent }: { label: string; value: number; detail: string; accent: 'neutral' | 'green' | 'orange' }) {
  const accentClass = { neutral: 'bg-[#dce7d7]', green: 'bg-[#80ad68]', orange: 'bg-[#d69a63]' }[accent]
  return <div className="rounded-lg border border-[#dce3dc] bg-white px-4 py-4 sm:px-5"><div className="flex items-start justify-between"><p className="text-xs font-medium text-[#728076]">{label}</p><span className={`mt-1 size-2 rounded-full ${accentClass}`} /></div><p className="mt-2 font-mono text-[28px] leading-none text-[#26362c]">{value.toLocaleString()}</p><p className="mt-2 text-[10px] text-[#919b93]">{detail}</p></div>
}

function LoadingRows() {
  return Array.from({ length: 4 }, (_, index) => <tr key={index}><td className="px-5 py-4"><div className="h-3 w-32 animate-pulse rounded bg-[#edf1eb]" /><div className="mt-2 h-2.5 w-20 animate-pulse rounded bg-[#f1f3f0]" /></td><td className="px-4 py-4"><div className="h-3 w-48 animate-pulse rounded bg-[#edf1eb]" /></td><td className="px-4 py-4"><div className="h-5 w-24 animate-pulse rounded bg-[#edf1eb]" /></td><td className="px-4 py-4"><div className="h-3 w-14 animate-pulse rounded bg-[#edf1eb]" /></td><td className="px-5 py-4"><div className="ml-auto h-[22px] w-10 animate-pulse rounded-full bg-[#edf1eb]" /></td></tr>)
}

export default App
