import type { MustHaveFeature, WizardSetter, WizardState } from '../types'
import {
  BudgetStep,
  DrivingStep,
  FiltersStep,
  LifestyleStep,
  ReviewStep,
} from './StepContent'

export function WizardSection({
  form,
  isFirstStep,
  isLastStep,
  isLoading,
  onFeatureToggle,
  onNext,
  onPrevious,
  onSubmit,
  setForm,
  stepIndex,
}: {
  form: WizardState
  isFirstStep: boolean
  isLastStep: boolean
  isLoading: boolean
  onFeatureToggle: (feature: MustHaveFeature) => void
  onNext: () => void
  onPrevious: () => void
  onSubmit: () => void
  setForm: WizardSetter
  stepIndex: number
}) {
  return (
    <section className="rounded-4xl border border-white/15 bg-[#130f0b] p-4 text-stone-100 shadow-[0_20px_80px_rgba(60,38,13,0.18)] md:p-6">
      {stepIndex === 0 ? <BudgetStep form={form} setForm={setForm} /> : null}
      {stepIndex === 1 ? <LifestyleStep form={form} setForm={setForm} /> : null}
      {stepIndex === 2 ? <DrivingStep form={form} setForm={setForm} /> : null}
      {stepIndex === 3 ? (
        <FiltersStep
          form={form}
          onFeatureToggle={onFeatureToggle}
          setForm={setForm}
        />
      ) : null}
      {stepIndex === 4 ? <ReviewStep form={form} /> : null}

      <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          className="rounded-full border border-white/15 px-5 py-3 text-sm text-stone-300 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
          disabled={isFirstStep || isLoading}
          onClick={onPrevious}
          type="button"
        >
          Previous
        </button>

        <div className="flex gap-3">
          {!isLastStep ? (
            <button
              className="rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200"
              onClick={onNext}
              type="button"
            >
              Continue
            </button>
          ) : (
            <button
              className="rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200 disabled:cursor-wait disabled:opacity-60"
              disabled={isLoading}
              onClick={onSubmit}
              type="button"
            >
              {isLoading ? 'Analyzing cars...' : 'Show my shortlist'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
