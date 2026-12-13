import { useState } from 'react'
import type { Pokemon } from './api/pokemon'
import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { NotFoundMessage } from './components/NotFoundMessage'
import { PokemonCard } from './components/PokemonCard'
import { PokemonModal } from './components/PokemonModal'
import { SearchForm } from './components/SearchForm'
import { ThemeToggle } from './components/ThemeToggle'
import { usePokemonList } from './hooks/usePokemonList'
import { usePokemonSearch } from './hooks/usePokemonSearch'
import { useTheme } from './hooks/useTheme'

function PokemonGrid({
  pokemons,
  onSelect,
}: {
  pokemons: Pokemon[]
  onSelect: (name: string) => void
}) {
  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {pokemons.map((pokemon) => (
        <li key={pokemon.name}>
          <PokemonCard pokemon={pokemon} onSelect={() => onSelect(pokemon.name)} />
        </li>
      ))}
    </ul>
  )
}

function App() {
  const [search, setSearch] = useState({ query: '', attempt: 0 })
  const { query, attempt } = search
  const listState = usePokemonList()
  const searchState = usePokemonSearch(query, attempt)
  const state = query === '' ? listState : searchState
  const { theme, toggleTheme } = useTheme()
  const [selected, setSelected] = useState<string | null>(null)
  const [openError, setOpenError] = useState(false)

  function handleSearch(nextQuery: string) {
    setSearch((prev) => ({ query: nextQuery, attempt: prev.attempt + 1 }))
  }

  function handleSelect(name: string) {
    setOpenError(false)
    setSelected(name)
  }

  function handleOpenError() {
    setSelected(null)
    setOpenError(true)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="bg-red-600 shadow dark:bg-red-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
          <h1 className="text-3xl font-bold text-white">Pokemon catalog</h1>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <SearchForm onSearch={handleSearch} />
        {openError && (
          <div className="mb-6">
            <ErrorMessage message="Failed to open Pokémon details." />
          </div>
        )}
        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && <ErrorMessage />}
        {state.status === 'notFound' && <NotFoundMessage query={query} />}
        {state.status === 'success' && (
          <PokemonGrid
            pokemons={Array.isArray(state.data) ? state.data : [state.data]}
            onSelect={handleSelect}
          />
        )}
      </main>
      {selected !== null && (
        <PokemonModal
          key={selected}
          name={selected}
          onClose={() => setSelected(null)}
          onOpenError={handleOpenError}
        />
      )}
    </div>
  )
}

export default App
