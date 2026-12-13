import { useEffect, useState } from 'react'
import { fetchPokemonDetails, type PokemonDetails } from '../api/pokemon'

export type PokemonDetailsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: PokemonDetails }

export function usePokemonDetails(name: string): PokemonDetailsState {
  const [state, setState] = useState<PokemonDetailsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonDetails(name, controller.signal)
      .then((data) => setState({ status: 'success', data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })

    return () => controller.abort()
  }, [name])

  return state
}
