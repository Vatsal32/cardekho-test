import {
  bodyTypeOptions,
  conditionOptions,
  featureOptions,
  ownershipOptions,
  priorityOptions,
  seatOptions,
  trafficOptions,
} from '../constants'
import type { MustHaveFeature, WizardSetter, WizardState } from '../types'
import { formatCurrency } from '../utils/formatters'
import { ChoiceCard, StepHeader, SummaryTile } from './Shared'

export function BudgetStep({
  form,
  setForm,
}: {
  form: WizardState
  setForm: WizardSetter
}) {
  return (
    <div className="space-y-6">
      <StepHeader
        eyebrow="Budget"
        title="What is your comfortable budget?"
        description="Set the range you actually want to shop in. The engine can optionally stretch the top end by ten percent."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <label className="rounded-[1.4rem] border border-white/10 bg-white/4 p-4">
          <span className="text-sm text-stone-300">Minimum budget</span>
          <input
            className="mt-3 w-full rounded-2xl border border-white/10 bg-stone-900 px-4 py-3 text-lg text-white outline-none transition focus:border-amber-300"
            min={0}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                minBudget: Number(event.target.value),
              }))
            }
            step={50000}
            type="number"
            value={form.minBudget}
          />
        </label>

        <label className="rounded-[1.4rem] border border-white/10 bg-white/4 p-4">
          <span className="text-sm text-stone-300">Maximum budget</span>
          <input
            className="mt-3 w-full rounded-2xl border border-white/10 bg-stone-900 px-4 py-3 text-lg text-white outline-none transition focus:border-amber-300"
            min={100000}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                maxBudget: Number(event.target.value),
              }))
            }
            step={50000}
            type="number"
            value={form.maxBudget}
          />
        </label>
      </div>

      <div className="rounded-[1.6rem] border border-white/10 bg-white/4 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-stone-200">Budget stretch</p>
            <p className="mt-1 text-sm text-stone-400">
              Let the engine look 10% above your upper limit for standout options.
            </p>
          </div>
          <button
            aria-pressed={form.stretchBudget}
            className={`relative h-9 w-17 rounded-full transition ${
              form.stretchBudget ? 'bg-amber-300' : 'bg-white/10'
            }`}
            onClick={() =>
              setForm((current) => ({
                ...current,
                stretchBudget: !current.stretchBudget,
              }))
            }
            type="button"
          >
            <span
              className={`absolute top-1 h-7 w-7 rounded-full bg-stone-950 transition ${
                form.stretchBudget ? 'left-9' : 'left-1'
              }`}
            />
          </button>
        </div>
        <input
          className="mt-5 w-full accent-amber-300"
          max={2500000}
          min={100000}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              maxBudget: Number(event.target.value),
            }))
          }
          step={50000}
          type="range"
          value={form.maxBudget}
        />
        <div className="mt-2 flex justify-between text-xs text-stone-500">
          <span>₹1L</span>
          <span>₹25L</span>
        </div>
      </div>
    </div>
  )
}

export function LifestyleStep({
  form,
  setForm,
}: {
  form: WizardState
  setForm: WizardSetter
}) {
  return (
    <div className="space-y-6">
      <StepHeader
        eyebrow="Lifestyle"
        title="Who usually travels, and what shape catches your eye?"
        description="This stage defines space needs, body style bias, and the condition profile to target before scoring."
      />

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.24em] text-stone-500">
          Passenger need
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {seatOptions.map((option, index) => (
            <ChoiceCard
              accent={index === 1 ? 'amber' : undefined}
              description={option.description}
              key={option.value}
              onSelect={(value) =>
                setForm((current) => ({ ...current, minSeats: value }))
              }
              selected={form.minSeats === option.value}
              title={option.title}
              value={option.value}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.24em] text-stone-500">
          Body style affinity
        </p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {bodyTypeOptions.map((option) => (
            <button
              className={`rounded-[1.4rem] border p-4 text-left transition ${
                form.bodyType === option.value
                  ? 'border-amber-300 bg-amber-50 text-stone-900'
                  : 'border-white/10 bg-white/4 text-stone-200 hover:border-white/20'
              }`}
              key={option.value}
              onClick={() =>
                setForm((current) => ({ ...current, bodyType: option.value }))
              }
              type="button"
            >
              <p className="text-2xl">{option.glyph}</p>
              <p className="mt-4 font-semibold">{option.title}</p>
              <p className="mt-2 text-sm opacity-75">{option.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.24em] text-stone-500">
          Condition target
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {conditionOptions.map((option) => (
            <ChoiceCard
              description={option.description}
              key={option.value}
              onSelect={(value) =>
                setForm((current) => ({ ...current, condition: value }))
              }
              selected={form.condition === option.value}
              title={option.title}
              value={option.value}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function DrivingStep({
  form,
  setForm,
}: {
  form: WizardState
  setForm: WizardSetter
}) {
  return (
    <div className="space-y-6">
      <StepHeader
        eyebrow="Driving"
        title="How do you drive, and what should the reviews say?"
        description="This section controls the weighted part of the recommendation engine: traffic patterns, performance bias, and ownership language."
      />

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.24em] text-stone-500">
          Daily driving
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {trafficOptions.map((option) => (
            <ChoiceCard
              description={option.description}
              key={option.value}
              onSelect={(value) =>
                setForm((current) => ({ ...current, traffic: value }))
              }
              selected={form.traffic === option.value}
              title={option.title}
              value={option.value}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.24em] text-stone-500">
          Driving priority
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {priorityOptions.map((option) => (
            <ChoiceCard
              description={option.description}
              key={option.value}
              onSelect={(value) =>
                setForm((current) => ({ ...current, priority: value }))
              }
              selected={form.priority === option.value}
              title={option.title}
              value={option.value}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.24em] text-stone-500">
          Ownership experience
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {ownershipOptions.map((option) => (
            <ChoiceCard
              description={option.description}
              key={option.value}
              onSelect={(value) =>
                setForm((current) => ({
                  ...current,
                  ownershipExperience: value,
                }))
              }
              selected={form.ownershipExperience === option.value}
              title={option.title}
              value={option.value}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function FiltersStep({
  form,
  onFeatureToggle,
  setForm,
}: {
  form: WizardState
  onFeatureToggle: (feature: MustHaveFeature) => void
  setForm: WizardSetter
}) {
  return (
    <div className="space-y-6">
      <StepHeader
        eyebrow="Filters"
        title="Set the hard filters"
        description="Safety is a strict threshold and the feature toggles act as dealbreakers."
      />

      <div className="rounded-[1.6rem] border border-white/10 bg-white/4 p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-white">
              Minimum safety rating
            </p>
            <p className="mt-1 text-sm text-stone-400">
              The backend will discard cars below this threshold.
            </p>
          </div>
          <div className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-stone-950">
            {form.minSafety}/5
          </div>
        </div>
        <input
          className="mt-5 w-full accent-amber-300"
          max={5}
          min={1}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              minSafety: Number(event.target.value),
            }))
          }
          step={1}
          type="range"
          value={form.minSafety}
        />
        <div className="mt-2 flex justify-between text-xs text-stone-500">
          <span>Flexible</span>
          <span>Top priority</span>
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.24em] text-stone-500">
          Dealbreaker features
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {featureOptions.map((feature) => {
            const selected = form.mustHaveFeatures.includes(feature)

            return (
              <button
                className={`rounded-[1.4rem] border p-4 text-left transition ${
                  selected
                    ? 'border-amber-300 bg-amber-50 text-stone-900'
                    : 'border-white/10 bg-white/4 text-stone-200 hover:border-white/20'
                }`}
                key={feature}
                onClick={() => onFeatureToggle(feature)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{feature}</p>
                    <p className="mt-2 text-sm opacity-75">
                      Must be present in every shortlisted recommendation.
                    </p>
                  </div>
                  <span
                    className={`mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs ${
                      selected
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-white/20 text-stone-400'
                    }`}
                  >
                    {selected ? '✓' : '+'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function ReviewStep({ form }: { form: WizardState }) {
  return (
    <div className="space-y-6">
      <StepHeader
        eyebrow="Review"
        title="Everything is ready to query the backend"
        description="This final step summarizes your preferences before the shortlist is generated."
      />

      <div className="grid gap-3 md:grid-cols-2">
        <SummaryTile label="Effective top budget">
          {formatCurrency(form.stretchBudget ? form.maxBudget * 1.1 : form.maxBudget)}
        </SummaryTile>
        <SummaryTile label="Body style">
          {form.bodyType === 'Open' ? 'No body-style restriction' : form.bodyType}
        </SummaryTile>
        <SummaryTile label="Ownership intent">{form.ownershipExperience}</SummaryTile>
        <SummaryTile label="Feature gates">
          {form.mustHaveFeatures.length > 0
            ? form.mustHaveFeatures.join(', ')
            : 'No hard feature constraints'}
        </SummaryTile>
      </div>
    </div>
  )
}
