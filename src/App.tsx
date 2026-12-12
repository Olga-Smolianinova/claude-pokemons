import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { PokemonCard } from './components/PokemonCard'
import { usePokemonList } from './hooks/usePokemonList'

function App() {
  const state = usePokemonList()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-red-600 shadow">
        <h1 className="mx-auto max-w-6xl px-4 py-5 text-3xl font-bold text-white">
          Pokemon catalog
        </h1>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && <ErrorMessage />}
        {state.status === 'success' && (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {state.data.map((pokemon) => (
              <li key={pokemon.name}>
                <PokemonCard pokemon={pokemon} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

export default App
