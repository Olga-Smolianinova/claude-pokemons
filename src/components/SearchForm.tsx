import { useState, type FormEvent } from 'react'

export function SearchForm({ onSearch }: { onSearch: (query: string) => void }) {
  const [value, setValue] = useState('')

  function handleChange(nextValue: string) {
    setValue(nextValue)
    if (nextValue === '') onSearch('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(value.trim().toLowerCase())
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="mb-8 flex gap-3">
      <label htmlFor="pokemon-search" className="sr-only">
        Pokémon name
      </label>
      <input
        id="pokemon-search"
        type="search"
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        placeholder="Search by exact name, e.g. pikachu"
        autoComplete="off"
        className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 shadow-sm placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-red-600 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-600/30"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-xl bg-red-600 px-5 py-2 font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600/50"
      >
        Search
      </button>
    </form>
  )
}
