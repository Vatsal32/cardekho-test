import type { ReactNode } from 'react'
import type { ChoiceCardProps } from '../types'

export function StepHeader({
  description,
  eyebrow,
  title,
}: {
  description: string
  eyebrow: string
  title: string
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{eyebrow}</p>
      <h2 className="mt-2 font-[Georgia] text-3xl text-white">{title}</h2>
      <p className="mt-3 max-w-[62ch] text-sm leading-6 text-stone-400">
        {description}
      </p>
    </div>
  )
}

export function ChoiceCard<T extends string | number>({
  accent,
  description,
  onSelect,
  selected,
  title,
  value,
}: ChoiceCardProps<T>) {
  return (
    <button
      className={`rounded-[1.4rem] border p-4 text-left transition ${
        selected
          ? 'border-amber-300 bg-amber-50 text-stone-900'
          : accent === 'amber'
            ? 'border-amber-300/15 bg-amber-300/8 text-stone-100 hover:border-amber-300/40'
            : 'border-white/10 bg-white/4 text-stone-100 hover:border-white/20'
      }`}
      onClick={() => onSelect(value)}
      type="button"
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 opacity-75">{description}</p>
    </button>
  )
}

export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.3rem] border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-stone-400">{label}</p>
      <p className="mt-3 font-[Georgia] text-2xl text-white">{value}</p>
    </div>
  )
}

export function SummaryTile({
  children,
  label,
}: {
  children: ReactNode
  label: string
}) {
  return (
    <div className="rounded-[1.3rem] border border-white/10 bg-white/4 p-4">
      <p className="text-xs uppercase tracking-[0.22em] text-stone-500">{label}</p>
      <p className="mt-3 text-sm leading-6 text-stone-100">{children}</p>
    </div>
  )
}

export function SummaryPill({ label }: { label: string }) {
  return (
    <span className="inline-flex min-h-11 max-w-full items-center whitespace-normal break-words rounded-full bg-stone-100 px-4 py-3 text-sm leading-5 text-stone-700">
      {label}
    </span>
  )
}

export function Badge({
  label,
  tone,
}: {
  label: string
  tone?: 'dark'
}) {
  return (
    <span
      className={`inline-flex min-h-11 max-w-full items-center whitespace-normal break-words px-4 py-3 text-sm leading-5 ${
        tone === 'dark'
          ? 'rounded-full bg-stone-950 text-white'
          : 'rounded-full bg-stone-100 text-stone-700'
      }`}
    >
      {label}
    </span>
  )
}

export function SpecBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.2rem] bg-stone-50 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-stone-500">{label}</p>
      <p className="mt-3 text-lg font-semibold text-stone-900">{value}</p>
    </div>
  )
}

export function LoadingState() {
  return (
    <div className="mt-6 space-y-4">
      <div className="rounded-[1.4rem] border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700">
        Analyzing thousands of cars and weighting your shortlist...
      </div>
      {[0, 1, 2].map((item) => (
        <div
          className="animate-pulse rounded-[1.6rem] border border-stone-200 bg-white p-5"
          key={item}
        >
          <div className="h-5 w-24 rounded-full bg-stone-200" />
          <div className="mt-4 h-8 w-3/5 rounded-full bg-stone-200" />
          <div className="mt-3 h-4 w-2/5 rounded-full bg-stone-100" />
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            {[0, 1, 2, 3].map((box) => (
              <div className="h-20 rounded-[1rem] bg-stone-100" key={box} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState() {
  return (
    <div className="mt-8 rounded-[1.8rem] border border-dashed border-stone-300 bg-stone-50 p-6 text-center">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
        Waiting for query
      </p>
      <h3 className="mt-3 font-[Georgia] text-3xl text-stone-900">
        Build your search and generate the shortlist.
      </h3>
      <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-6 text-stone-600">
        Work through the wizard, then submit to render ranked recommendation cards
        with reasons, specs, pricing, and review snippets.
      </p>
    </div>
  )
}

export function NoResultsState() {
  return (
    <div className="mt-8 rounded-[1.8rem] border border-stone-200 bg-stone-50 p-6 text-center">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
        No exact matches
      </p>
      <h3 className="mt-3 font-[Georgia] text-3xl text-stone-900">
        The current filters are too tight.
      </h3>
      <p className="mx-auto mt-3 max-w-[44ch] text-sm leading-6 text-stone-600">
        Try reducing the minimum safety threshold, loosening feature dealbreakers,
        or widening the budget to let the recommendation engine surface more cars.
      </p>
    </div>
  )
}
