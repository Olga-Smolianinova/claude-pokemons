export function LoadMoreButton({
  loading,
  onClick,
}: {
  loading: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      // aria-disabled instead of disabled: a disabled button loses keyboard focus.
      onClick={loading ? undefined : onClick}
      aria-disabled={loading}
      aria-busy={loading}
      className="cursor-pointer rounded-xl bg-red-600 px-6 py-2 font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600/50 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:hover:bg-red-600"
    >
      {loading ? 'Loading…' : 'Load more'}
    </button>
  )
}
