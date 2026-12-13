import { useEffect, useRef, type MouseEvent } from 'react'
import type { PokemonDetails } from '../api/pokemon'
import { usePokemonDetails } from '../hooks/usePokemonDetails'
import { ErrorBoundary } from './ErrorBoundary'
import { ErrorMessage } from './ErrorMessage'
import { Loader } from './Loader'
import { capitalize } from '../utils/capitalize'

interface PokemonModalProps {
  name: string
  onClose: () => void
  onOpenError: () => void
}

function DetailsContent({ details }: { details: PokemonDetails }) {
  const rows = [
    { label: 'Height', value: details.heightM === undefined ? '' : `${details.heightM} m` },
    { label: 'Weight', value: details.weightKg === undefined ? '' : `${details.weightKg} kg` },
    { label: 'Abilities', value: details.abilities.map(capitalize).join(', ') },
    { label: 'Genus', value: details.genus ?? '' },
    { label: 'Habitat', value: details.habitat ? capitalize(details.habitat) : '' },
    { label: 'Color', value: details.color ? capitalize(details.color) : '' },
  ].filter((row) => row.value !== '')

  return (
    <div className="flex flex-col items-center">
      <div className="flex h-48 w-48 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        <img
          src={details.image}
          alt={capitalize(details.name)}
          width={176}
          height={176}
          className="h-44 w-44 object-contain"
        />
      </div>
      <p className="mt-3 font-mono text-sm text-slate-500 dark:text-slate-400">{details.number}</p>
      {details.types.length > 0 && (
        <ul className="mt-2 flex flex-wrap justify-center gap-2" aria-label="Types">
          {details.types.map((type) => (
            <li
              key={type}
              className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300"
            >
              {capitalize(type)}
            </li>
          ))}
        </ul>
      )}
      {details.description && (
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">{details.description}</p>
      )}
      {rows.length > 0 && (
        <dl className="mt-5 grid w-full grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{row.label}</dt>
              <dd className="text-slate-900 dark:text-slate-100">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

function DetailsBody({ name }: { name: string }) {
  const state = usePokemonDetails(name)

  if (state.status === 'loading') return <Loader />
  if (state.status === 'error') {
    return <ErrorMessage message="Failed to load Pokémon details. Please try again later." />
  }
  return <DetailsContent details={state.data} />
}

export function PokemonModal({ name, onClose, onOpenError }: PokemonModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOnBackdrop = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    try {
      if (!dialog) throw new Error('Dialog element is missing.')
      if (!dialog.open) dialog.showModal()
    } catch {
      onOpenError()
    }
  }, [onOpenError])

  function closeDialog() {
    dialogRef.current?.close()
  }

  function handleMouseDown(event: MouseEvent<HTMLDialogElement>) {
    pressedOnBackdrop.current = event.target === event.currentTarget
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (pressedOnBackdrop.current && event.target === event.currentTarget) closeDialog()
    pressedOnBackdrop.current = false
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pokemon-modal-title"
      onClose={onClose}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="max-h-[85vh] overflow-y-auto p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="pokemon-modal-title" className="text-2xl font-bold">
            {capitalize(name)}
          </h2>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close"
            title="Close"
            className="-m-1 cursor-pointer rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-6 w-6">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <ErrorBoundary fallback={<ErrorMessage message="Failed to show Pokémon details." />}>
          <DetailsBody name={name} />
        </ErrorBoundary>
      </div>
    </dialog>
  )
}
