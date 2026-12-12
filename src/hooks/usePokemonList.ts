import { useEffect, useState } from 'react'
import { fetchPokemonList, type Pokemon } from '../api/pokemon'

export type PokemonListState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Pokemon[] }

export function usePokemonList(): PokemonListState {
  const [state, setState] = useState<PokemonListState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonList(controller.signal)
      .then((data) => setState({ status: 'success', data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })

    return () => controller.abort()
  }, [])

  return state
}
