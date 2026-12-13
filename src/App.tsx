import { useEffect, useRef, useState, type Ref } from 'react'
import type { Pokemon } from './api/pokemon'
import { ErrorMessage } from './components/ErrorMessage'
import { LoadMoreButton } from './components/LoadMoreButton'
import { Loader } from './components/Loader'
import { NotFoundMessage } from './components/NotFoundMessage'
import { PokemonCard } from './components/PokemonCard'
import { PokemonModal } from './components/PokemonModal'
import { ScrollToTopButton } from './components/ScrollToTopButton'
import { SearchForm } from './components/SearchForm'
import { ThemeToggle } from './components/ThemeToggle'
import { usePokemonList } from './hooks/usePokemonList'
import { usePokemonSearch } from './hooks/usePokemonSearch'
import { useTheme } from './hooks/useTheme'

function PokemonGrid({
  pokemons,
  onSelect,
  listRef,
}: {
  pokemons: Pokemon[]
  onSelect: (name: string) => void
  listRef?: Ref<HTMLUListElement>
}) {
  return (
    <ul ref={listRef} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
  const { state: listState, loadMore } = usePokemonList()
  const searchState = usePokemonSearch(query, attempt)
  const state = query === '' ? listState : searchState
  const { theme, toggleTheme } = useTheme()
  const [selected, setSelected] = useState<string | null>(null)
  const [openError, setOpenError] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  // Index of the first card of the page being loaded, set only when the
  // "Load more" button has keyboard focus.
  const focusIndexAfterLoad = useRef<number | null>(null)

  useEffect(() => {
    const index = focusIndexAfterLoad.current
    if (index === null || listState.status !== 'success' || listState.loadingMore) return
    focusIndexAfterLoad.current = null
    // The button stays when there are more pages, so focus stays on it.
    if (listState.hasMore) return
    const cards = listRef.current?.querySelectorAll<HTMLButtonElement>('li button')
    cards?.[Math.min(index, cards.length - 1)]?.focus()
  }, [listState])

  function handleLoadMore() {
    const active = document.activeElement
    focusIndexAfterLoad.current =
      listState.status === 'success' && active instanceof HTMLElement && active.matches(':focus-visible')
        ? listState.data.length
        : null
    loadMore()
  }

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
      <header className="sticky top-0 z-10 bg-red-600 shadow dark:bg-red-800">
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
            listRef={listRef}
          />
        )}
        {query === '' &&
          listState.status === 'success' &&
          (listState.hasMore || listState.loadMoreError !== null) && (
            <div className="mt-8 flex flex-col items-center gap-4">
              {listState.loadMoreError !== null && (
                <ErrorMessage message="Failed to load more Pokémon. Please try again." />
              )}
              {listState.hasMore && (
                <LoadMoreButton loading={listState.loadingMore} onClick={handleLoadMore} />
              )}
            </div>
          )}
      </main>
      <ScrollToTopButton focusTargetId="pokemon-search" />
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
