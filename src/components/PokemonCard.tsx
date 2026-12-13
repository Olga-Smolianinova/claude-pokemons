import type { Pokemon } from '../api/pokemon'

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  const name = capitalize(pokemon.name)

  return (
    <article className="flex flex-col items-center rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-900 dark:ring-slate-800">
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
      <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{name}</h2>
    </article>
  )
}
