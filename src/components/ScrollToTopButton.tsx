import { useEffect, useState } from 'react'

const SHOW_AFTER_PX = 400

export function ScrollToTopButton({ focusTargetId }: { focusTargetId: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY > SHOW_AFTER_PX)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  function scrollToTop(button: HTMLButtonElement) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    // The button hides at the top, so move keyboard focus to a stable target.
    if (button.matches(':focus-visible')) {
      document.getElementById(focusTargetId)?.focus({ preventScroll: true })
    }
  }

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={(event) => scrollToTop(event.currentTarget)}
      aria-label="Scroll to top"
      title="Scroll to top"
      className="fixed right-6 bottom-6 z-10 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600/50 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  )
}
