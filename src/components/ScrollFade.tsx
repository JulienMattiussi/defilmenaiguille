import { useEffect, useState, type ReactNode, type RefObject } from 'react'

/** A horizontal scroller whose sides blur when content goes past them */
export function ScrollFade({
  scroller,
  children,
}: {
  scroller: RefObject<HTMLDivElement | null>
  children: ReactNode
}) {
  const edges = useOverflowEdges(scroller)
  return (
    <div className="relative">
      <Fade side="left" shown={edges.left} />
      <Fade side="right" shown={edges.right} />
      <div ref={scroller} className="overflow-x-auto pb-3">
        {children}
      </div>
    </div>
  )
}

/** Which sides of a scroller hide some of its content */
function useOverflowEdges(ref: RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState({ left: false, right: false })
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => {
      const left = element.scrollLeft > 1
      const right = element.scrollLeft + element.clientWidth < element.scrollWidth - 1
      setEdges((current) =>
        current.left === left && current.right === right ? current : { left, right },
      )
    }
    update()
    element.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => {
      element.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [ref])
  return edges
}

/** Blurs the content leaving the visible part, above the scrollbar */
function Fade({ side, shown }: { side: 'left' | 'right'; shown: boolean }) {
  const toward = side === 'left' ? 'to right' : 'to left'
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 bottom-4 z-10 w-20 backdrop-blur-[3px] transition-opacity duration-300 ${side === 'left' ? 'left-0' : 'right-0'} ${shown ? 'opacity-100' : 'opacity-0'}`}
      style={{
        background: `linear-gradient(${toward}, var(--color-ink), transparent)`,
        maskImage: `linear-gradient(${toward}, #000 30%, transparent)`,
      }}
    />
  )
}
