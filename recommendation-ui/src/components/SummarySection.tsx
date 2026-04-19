import type { WizardState } from '../types'
import { formatInrCompact } from '../utils/formatters'
import { SummaryPill } from './Shared'

export function SummarySection({ form }: { form: WizardState }) {
  return (
    <section className="rounded-4xl border border-stone-900/8 bg-white/75 p-5 shadow-[0_18px_70px_rgba(92,73,42,0.12)] backdrop-blur-sm md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-stone-500">
            Live summary
          </p>
          <h2 className="mt-2 font-[Georgia] text-3xl text-stone-900">
            Your current search brief
          </h2>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <SummaryPill
          label={`₹ ${formatInrCompact(form.minBudget)} - ${formatInrCompact(form.maxBudget)}`}
        />
        <SummaryPill label={`${form.minSeats}+ seats`} />
        <SummaryPill label={`${form.minSafety}+ safety`} />
        <SummaryPill label={form.condition} />
        <SummaryPill label={form.traffic} />
        <SummaryPill label={form.priority} />
        <SummaryPill label={form.ownershipExperience} />
        <SummaryPill
          label={form.bodyType === 'Open' ? 'Any body type' : form.bodyType}
        />
      </div>

      {form.mustHaveFeatures.length > 0 ? (
        <div className="mt-4 rounded-[1.2rem] bg-stone-100 p-4">
          <p className="text-sm font-semibold text-stone-700">Must-have features</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {form.mustHaveFeatures.map((feature) => (
              <span
                className="inline-flex min-h-11 max-w-full items-center whitespace-normal break-words rounded-full bg-white px-4 py-3 text-sm leading-5 text-stone-700"
                key={feature}
              >
                {feature}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
