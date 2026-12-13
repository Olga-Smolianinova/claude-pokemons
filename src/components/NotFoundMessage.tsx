export function NotFoundMessage({ query }: { query: string }) {
  return (
    <p
      role="status"
      className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
    >
      No Pokémon found with the name "{query}".
    </p>
  )
}
