import type { Pokemon } from '../api/pokemon'
import { capitalize } from '../utils/capitalize'

export function PokemonCard({ pokemon, onSelect }: { pokemon: Pokemon; onSelect: () => void }) {
  const name = capitalize(pokemon.name)

  return (
    <article className="relative flex cursor-pointer flex-col items-center rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition focus-within:ring-2 focus-within:ring-red-600 hover:shadow-md dark:bg-slate-900 dark:ring-slate-800 dark:focus-within:ring-red-600">
      <div className="flex h-40 w-40 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        <img
          src={pokemon.image}
          alt={name}
          width={160}
          height={160}
          loading="lazy"
          className="h-36 w-36 object-contain"
        />
      </div>
      <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">
        <button
          type="button"
          onClick={onSelect}
          aria-haspopup="dialog"
          className="cursor-pointer after:absolute after:inset-0 after:rounded-2xl focus:outline-none"
        >
          {name}
        </button>
      </h2>
    </article>
  )
}
