import { useEffect, useRef } from 'react'

/** Asks before throwing away a game under way */
export function QuitDialog({ onQuit, onStay }: { onQuit: () => void; onStay: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal?.()
  }, [])

  return (
    <dialog
      ref={dialog}
      onCancel={onStay}
      aria-labelledby="quit-title"
      className="m-auto max-w-[420px] rounded-2xl border border-line bg-surface p-7 text-text backdrop:bg-ink/80"
    >
      <h2 id="quit-title" className="m-0 font-display text-2xl font-bold">
        Quitter la partie&nbsp;?
      </h2>
      <p className="mt-3 mb-6 text-muted">La partie en cours sera perdue.</p>
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onStay}
          autoFocus
          className="min-h-11 cursor-pointer rounded-full border border-line-strong bg-transparent px-5 text-[15px] text-text hover:border-muted"
        >
          Continuer la partie
        </button>
        <button
          type="button"
          onClick={onQuit}
          className="min-h-11 cursor-pointer rounded-full border-0 bg-start px-5 text-[15px] font-semibold text-ink hover:bg-[#ffd27a]"
        >
          Quitter
        </button>
      </div>
    </dialog>
  )
}
