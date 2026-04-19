import { useState } from 'react'
import { API_BASE_URL, initialState, steps } from './constants'
import { HeroSection } from './components/HeroSection'
import { ResultsSection } from './components/ResultsSection'
import { SummarySection } from './components/SummarySection'
import { WizardSection } from './components/WizardSection'
import type { MustHaveFeature, RecommendationResponse, WizardState } from './types'

function App() {
  const [stepIndex, setStepIndex] = useState(0)
  const [form, setForm] = useState<WizardState>(initialState)
  const [results, setResults] = useState<RecommendationResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isFirstStep = stepIndex === 0
  const isLastStep = stepIndex === steps.length - 1
  const progress = ((stepIndex + 1) / steps.length) * 100

  async function handleSubmit() {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE_URL}/recommendations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          minBudget: form.minBudget,
          maxBudget: form.maxBudget,
          stretchBudget: form.stretchBudget,
          minSeats: form.minSeats,
          minSafety: form.minSafety,
          condition: form.condition,
          traffic: form.traffic,
          priority: form.priority,
          ownershipExperience: form.ownershipExperience,
          bodyType: form.bodyType,
          mustHaveFeatures: form.mustHaveFeatures,
          limit: 5,
        }),
      })

      if (!response.ok) {
        throw new Error('The recommendation service could not process this request.')
      }

      const data = (await response.json()) as RecommendationResponse
      setResults(data)
    } catch (submissionError) {
      if (submissionError instanceof Error) {
        setError(submissionError.message)
      } else {
        setError('Something went wrong while contacting the recommendation API.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  function handleFeatureToggle(feature: MustHaveFeature) {
    setForm((current) => ({
      ...current,
      mustHaveFeatures: current.mustHaveFeatures.includes(feature)
        ? current.mustHaveFeatures.filter((entry) => entry !== feature)
        : [...current.mustHaveFeatures, feature],
    }))
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(245,180,87,0.24),transparent_32%),linear-gradient(180deg,#f8f4eb_0%,#efe6d2_46%,#ddd0b2_100%)] text-stone-900">
      <div className="mx-auto flex min-h-screen w-full max-w-375 flex-col gap-6 px-4 py-4 md:px-8 md:py-8">
        <HeroSection
          form={form}
          onStepSelect={setStepIndex}
          progress={progress}
          stepIndex={stepIndex}
          stepLabel={steps[stepIndex].label}
          stepLabels={steps.map((step) => step.label)}
        />

        <WizardSection
          form={form}
          isFirstStep={isFirstStep}
          isLastStep={isLastStep}
          isLoading={isLoading}
          onFeatureToggle={handleFeatureToggle}
          onNext={() =>
            setStepIndex((current) => Math.min(steps.length - 1, current + 1))
          }
          onPrevious={() => setStepIndex((current) => Math.max(0, current - 1))}
          onSubmit={() => {
            void handleSubmit()
          }}
          setForm={setForm}
          stepIndex={stepIndex}
        />

        <section className="flex flex-col gap-5">
          <SummarySection form={form} />
          <ResultsSection error={error} isLoading={isLoading} results={results} />
        </section>
      </div>
    </div>
  )
}

export default App
