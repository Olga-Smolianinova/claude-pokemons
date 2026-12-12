export function ErrorMessage() {
  return (
    <p
      role="alert"
      className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-red-700"
    >
      Failed to load Pokémon. Please try again later.
    </p>
  )
}
