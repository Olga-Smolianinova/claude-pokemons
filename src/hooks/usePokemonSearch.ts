import { useEffect, useState } from 'react'
import { fetchPokemonByName, type Pokemon } from '../api/pokemon'

type SearchResult =
  | { status: 'error'; message: string }
  | { status: 'notFound' }
  | { status: 'success'; data: Pokemon }

export type PokemonSearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | SearchResult

export function usePokemonSearch(
  query: string,
  attempt: number,
): PokemonSearchState {
  const [stored, setStored] = useState<{
    query: string
    attempt: number
    result: SearchResult
  } | null>(null)

  useEffect(() => {
    if (query === '') return
    const controller = new AbortController()

    fetchPokemonByName(query, controller.signal)
      .then((data) =>
        setStored({
          query,
          attempt,
          result: data
            ? { status: 'success', data }
            : { status: 'notFound' },
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setStored({ query, attempt, result: { status: 'error', message } })
      })

    return () => controller.abort()
  }, [query, attempt])

  if (query === '') return { status: 'idle' }
  if (stored?.query !== query || stored.attempt !== attempt) {
    return { status: 'loading' }
  }
  return stored.result
}
