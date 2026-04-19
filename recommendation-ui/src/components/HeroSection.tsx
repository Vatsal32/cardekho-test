import heroImage from '../assets/hero.png'
import type { WizardState } from '../types'
import { formatCurrency } from '../utils/formatters'
import { MetricCard } from './Shared'

export function HeroSection({
  form,
  progress,
  stepIndex,
  stepLabel,
  stepLabels,
  onStepSelect,
}: {
  form: WizardState
  progress: number
  stepIndex: number
  stepLabel: string
  stepLabels: string[]
  onStepSelect: (index: number) => void
}) {
  return (
    <section className="overflow-hidden rounded-4xl border border-white/40 bg-stone-950 text-stone-100 shadow-[0_20px_90px_rgba(60,38,13,0.2)]">
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(247,179,43,0.25),transparent_48%),linear-gradient(180deg,rgba(255,255,255,0.08),transparent_55%)]" />
        <div className="grid gap-6 px-5 py-6 md:px-8 md:py-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-amber-300/75">
                  Used car matchmaker
                </p>
                <h1 className="mt-3 max-w-[14ch] font-[Georgia] text-4xl leading-none md:text-5xl">
                  Find the shortlist that fits your real life.
                </h1>
              </div>
              <div className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-stone-300">
                Step {stepIndex + 1} of {stepLabels.length}
              </div>
            </div>

            <p className="max-w-[58ch] text-sm leading-6 text-stone-300 md:text-base">
              Tell the system how you drive, what matters in ownership, and where
              your budget is comfortable. The UI sends a structured payload to
              your recommendation API and turns the response into an explainable
              shortlist.
            </p>

            <div className="rounded-[1.6rem] border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-stone-400">
                    Progress
                  </p>
                  <p className="mt-1 text-sm text-stone-200">{stepLabel}</p>
                </div>
                <p className="text-sm text-amber-300">{Math.round(progress)}%</p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,_#f59e0b,_#fcd34d)] transition-[width] duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
                  <div className="mt-4 grid gap-2 md:grid-cols-5">
                {stepLabels.map((label, index) => (
                  <button
                    className={`rounded-2xl px-3 py-3 text-left text-sm transition ${
                      index === stepIndex
                        ? 'bg-amber-300 text-stone-950'
                        : index < stepIndex
                          ? 'bg-white/12 text-white'
                          : 'bg-white/5 text-stone-400'
                    }`}
                    key={index}
                    onClick={() => onStepSelect(index)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 flex min-h-80 flex-col justify-between gap-4 rounded-4xl bg-[#23170d] p-4 md:p-6">
            <div className="overflow-hidden rounded-[1.4rem] border border-white/10 bg-stone-900">
              <img
                alt="Car recommendation preview"
                className="h-70 w-full object-cover opacity-90 md:h-90"
                src={heroImage}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <MetricCard label="Budget sweet spot" value={formatCurrency(form.maxBudget)} />
              <MetricCard label="Safety floor" value={`${form.minSafety}/5`} />
              <MetricCard label="Seat need" value={`${form.minSeats}+`} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
