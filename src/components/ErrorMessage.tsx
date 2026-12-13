export function ErrorMessage({
  message = 'Failed to load Pokémon. Please try again later.',
}: {
  message?: string
}) {
  return (
    <p
      role="alert"
      className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
    >
      {message}
    </p>
  )
}
