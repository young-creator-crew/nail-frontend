import { Children, useEffect, useId, useRef, useState } from "react"
import styles from "./Carousel.module.css"

export function Carousel({ children, label, className = "" }) {
  const items = Children.toArray(children)
  const totalLabel = `${items.length} ${items.length === 1 ? "serviço" : "serviços"}`
  const trackId = useId()
  const trackRef = useRef(null)
  const [position, setPosition] = useState({ first: 0, last: 0, atStart: true, atEnd: true })

  useEffect(() => {
    const track = trackRef.current
    const update = () => {
      const bounds = track.getBoundingClientRect()
      const padding = parseFloat(getComputedStyle(track).paddingLeft)
      const visible = [...track.children].flatMap((slide, index) => {
        const box = slide.getBoundingClientRect()
        return box.right > bounds.left + padding + 1 && box.left < bounds.right - padding - 1 ? [index + 1] : []
      })
      const next = {
        first: visible[0] ?? 0,
        last: visible.at(-1) ?? 0,
        atStart: track.scrollLeft <= 1,
        atEnd: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1,
      }
      setPosition((previous) => previous.first === next.first && previous.last === next.last
        && previous.atStart === next.atStart && previous.atEnd === next.atEnd ? previous : next)
    }
    const observer = new ResizeObserver(update)
    observer.observe(track)
    track.addEventListener("scroll", update, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener("scroll", update)
    }
  }, [items.length])

  const scrollToItem = (index) => {
    const track = trackRef.current
    const slide = track.children[Math.max(0, Math.min(index, items.length - 1))]
    const padding = parseFloat(getComputedStyle(track).paddingLeft)
    track.scrollTo({
      left: slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft - padding,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
  }

  const move = (direction) => {
    const columns = Number(getComputedStyle(trackRef.current).getPropertyValue("--carousel-columns"))
    scrollToItem(position.first - 1 + direction * columns)
  }

  const onKeyDown = (event) => {
    if (event.target !== event.currentTarget || items.length === 0) return
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    if (event.key === "Home") scrollToItem(0)
    else if (event.key === "End") scrollToItem(items.length - 1)
    else move(event.key === "ArrowRight" ? 1 : -1)
  }

  return (
    <section className={`${styles.carousel} ${className}`} aria-label={label} aria-roledescription="carrossel">
      <div
        id={trackId}
        ref={trackRef}
        className={styles.track}
        role="group"
        aria-label="Itens do carrossel. Use as setas do teclado para navegar."
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {items.map((item, index) => (
          <div className={styles.slide} key={item.key} role="group" aria-roledescription="slide" aria-label={`${index + 1} de ${items.length}`}>
            {item}
          </div>
        ))}
      </div>
      <div className={styles.footer}>
        <span className={styles.summary} role="status">
          {position.first > 0 ? `${position.first}–${position.last} de ${totalLabel}` : totalLabel}
        </span>
        <div className={styles.controls}>
          <button type="button" aria-label="Serviços anteriores" aria-controls={trackId} disabled={position.atStart} onClick={() => move(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m14 6-6 6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label="Próximos serviços" aria-controls={trackId} disabled={position.atEnd} onClick={() => move(1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m10 6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
