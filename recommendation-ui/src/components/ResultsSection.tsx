import type { RecommendationResponse } from '../types'
import { formatCurrency, formatKm } from '../utils/formatters'
import {
  Badge,
  EmptyState,
  LoadingState,
  NoResultsState,
  SpecBox,
} from './Shared'

export function ResultsSection({
  error,
  isLoading,
  results,
}: {
  error: string | null
  isLoading: boolean
  results: RecommendationResponse | null
}) {
  return (
    <section className="min-h-130 rounded-4xl border border-stone-900/8 bg-[#fffdfa] p-5 shadow-[0_18px_70px_rgba(92,73,42,0.12)] md:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-stone-500">
            Results
          </p>
          <h2 className="mt-2 font-[Georgia] text-3xl text-stone-900">
            Weighted shortlist
          </h2>
        </div>
        {results ? (
          <div className="rounded-full bg-amber-200 px-4 py-2 text-sm font-semibold text-stone-900">
            {results.count} matches
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="mt-6 rounded-[1.4rem] border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      ) : null}

      {isLoading ? <LoadingState /> : null}

      {!isLoading && results && results.recommendations.length > 0 ? (
        <div className="mt-6 space-y-4">
          {results.recommendations.map((car) => (
            <article
              className="rounded-[1.6rem] border border-stone-200 bg-white p-5 shadow-[0_8px_30px_rgba(68,55,29,0.08)]"
              key={car.id}
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-stone-400">
                    {car.bodyType} • {car.sellerType}
                  </p>
                  <h3 className="mt-2 font-[Georgia] text-2xl text-stone-900">
                    {car.brand} {car.model}
                  </h3>
                  <p className="mt-1 text-sm text-stone-600">{car.carName}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge label={`${car.matchScore}% match`} tone="dark" />
                  <Badge label={`${car.vehicleAge} yrs old`} />
                  <Badge label={`${formatKm(car.kmDriven)} km`} />
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <SpecBox label="Transmission" value={car.transmissionType} />
                <SpecBox label="Fuel" value={car.fuelType} />
                <SpecBox label="Engine" value={`${car.engine} cc`} />
                <SpecBox label="Mileage" value={`${car.mileage} kmpl`} />
              </div>

              <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-stone-700">Why it surfaced</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {car.reasons.map((reason) => (
                      <span
                        className="inline-flex min-h-11 max-w-full items-center whitespace-normal break-words rounded-full bg-stone-100 px-4 py-3 text-sm leading-5 text-stone-700"
                        key={reason}
                      >
                        {reason}
                      </span>
                    ))}
                  </div>

                  {car.features.length > 0 ? (
                    <>
                      <p className="mt-4 text-sm font-semibold text-stone-700">
                        Notable features
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {car.features.map((feature) => (
                          <span
                            className="inline-flex min-h-11 max-w-full items-center whitespace-normal break-words rounded-full border border-stone-200 px-4 py-3 text-sm leading-5 text-stone-700"
                            key={feature}
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>

                <div className="lg:w-[240px]">
                  <div className="rounded-[1.4rem] bg-stone-950 p-4 text-white">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300/80">
                      Listed price
                    </p>
                    <p className="mt-2 font-[Georgia] text-3xl">
                      {formatCurrency(car.sellingPrice)}
                    </p>
                    <p className="mt-3 text-sm text-stone-300">
                      Safety rating: {car.safetyRatings}/5
                    </p>
                  </div>
                </div>
              </div>

              <blockquote className="mt-5 rounded-[1.4rem] border border-amber-200 bg-amber-50/70 p-4 text-sm leading-6 text-stone-700">
                “{car.userReview}”
              </blockquote>
            </article>
          ))}
        </div>
      ) : null}

      {!isLoading && !results ? <EmptyState /> : null}

      {!isLoading && results && results.recommendations.length === 0 ? (
        <NoResultsState />
      ) : null}
    </section>
  )
}
