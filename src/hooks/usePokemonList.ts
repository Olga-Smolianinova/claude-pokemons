import { useEffect, useState } from 'react'
import { fetchPokemonList, type Pokemon } from '../api/pokemon'

export type PokemonListState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'success'
      data: Pokemon[]
      nextOffset: number
      hasMore: boolean
      loadingMore: boolean
      loadMoreError: string | null
    }

export function usePokemonList(): {
  state: PokemonListState
  loadMore: () => void
} {
  const [state, setState] = useState<PokemonListState>({ status: 'loading' })
  const [request, setRequest] = useState({ offset: 0, attempt: 0 })

  useEffect(() => {
    const controller = new AbortController()
    const { offset } = request

    fetchPokemonList(offset, controller.signal)
      .then(({ pokemons, hasMore }) =>
        setState((prev) => {
          const existing = offset > 0 && prev.status === 'success' ? prev.data : []
          const names = new Set(existing.map((pokemon) => pokemon.name))
          return {
            status: 'success',
            data: [...existing, ...pokemons.filter((pokemon) => !names.has(pokemon.name))],
            nextOffset: offset + pokemons.length,
            hasMore: hasMore && pokemons.length > 0,
            loadingMore: false,
            loadMoreError: null,
          }
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState((prev) =>
          offset > 0 && prev.status === 'success'
            ? { ...prev, loadingMore: false, loadMoreError: message }
            : { status: 'error', message },
        )
      })

    return () => controller.abort()
  }, [request])

  function loadMore() {
    if (state.status !== 'success' || !state.hasMore || state.loadingMore) return
    setState({ ...state, loadingMore: true, loadMoreError: null })
    setRequest((prev) => ({ offset: state.nextOffset, attempt: prev.attempt + 1 }))
  }

  return { state, loadMore }
}
