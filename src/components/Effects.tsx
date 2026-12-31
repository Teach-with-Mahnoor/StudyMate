import { useEffect } from 'react'

const OBJECTS = ['📚', '🎓', '⭐', '✏️', '💡', '🌟', '📖', '🎓']

// Purely visual: loader, floating objects, particles and mouse-following tilt.
export default function Effects() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return
    let card: HTMLElement | null = null
    const flat = () => { card?.style.removeProperty('--rx'); card?.style.removeProperty('--ry') }
    const move = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--px', String(e.clientX / innerWidth - 0.5))
      document.documentElement.style.setProperty('--py', String(e.clientY / innerHeight - 0.5))
      const next = (e.target as Element).closest<HTMLElement>('.lift')
      if (next !== card) { flat(); card = next }
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--rx', `${((box.top + box.height / 2 - e.clientY) / box.height) * 10}deg`)
      card.style.setProperty('--ry', `${((e.clientX - box.left - box.width / 2) / box.width) * 10}deg`)
    }
    document.addEventListener('pointermove', move)
    return () => { document.removeEventListener('pointermove', move); flat() }
  }, [])

  return (
    <>
      <div className="loader" aria-hidden="true"><span>🎓</span></div>
      <div className="scene" aria-hidden="true">
        {OBJECTS.map((o, i) => <span key={i} className="float-object" style={{ left: `${(i * 13 + 5) % 95}%`, top: `${(i * 29 + 8) % 90}%`, animationDelay: `-${i * 1.7}s` }}>{o}</span>)}
        {Array.from({ length: 18 }, (_, i) => <i key={i} className="particle" style={{ left: `${(i * 37) % 100}%`, animationDelay: `-${i * 1.3}s`, animationDuration: `${12 + (i % 5) * 3}s` }} />)}
      </div>
    </>
  )
}
