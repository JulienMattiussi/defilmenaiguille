import { flushSync } from 'react-dom'

export function reducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/**
 * Applies a screen change inside a view transition: elements sharing a
 * `view-transition-name` on both screens glide from one place to the other.
 */
export function morph(update: () => void) {
  if (!document.startViewTransition || reducedMotion()) return update()
  document.startViewTransition(() => flushSync(update))
}
