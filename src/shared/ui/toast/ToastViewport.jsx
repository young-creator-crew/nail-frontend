import { useEffect, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { getToasts, restorePendingToast, subscribeToToasts, toast } from "./toast"
import styles from "./ToastViewport.module.css"

const TOAST_DURATION_MS = 2000
const TOAST_EXIT_MS = 380

function Toast({ notification }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [phase, setPhase] = useState("entering")
  const paused = hovered || focused
  const { id, type, message } = notification

  useEffect(() => {
    let innerFrame = 0
    const outerFrame = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(() => {
        setPhase((current) => (current === "entering" ? "visible" : current))
      })
    })
    return () => {
      window.cancelAnimationFrame(outerFrame)
      window.cancelAnimationFrame(innerFrame)
    }
  }, [])

  useEffect(() => {
    if (paused || phase !== "visible") return
    const timer = window.setTimeout(() => setPhase("exiting"), TOAST_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [paused, phase])

  useEffect(() => {
    if (phase !== "exiting") return
    const timer = window.setTimeout(() => toast.dismiss(id), TOAST_EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [id, phase])

  const phaseClass = phase === "visible"
    ? styles.visible
    : phase === "exiting"
      ? styles.exiting
      : styles.entering

  return (
    <div
      className={`${styles.toast} ${type === "error" ? styles.error : ""} ${phaseClass}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <span className={styles.icon} aria-hidden="true">{type === "error" ? "!" : "✓"}</span>
      <div className={styles.content}>
        <strong>{type === "error" ? "Não foi possível concluir" : "Tudo certo!"}</strong>
        <p>{message}</p>
      </div>
      <button type="button" className={styles.close} aria-label={`Fechar notificação: ${message}`} onClick={() => setPhase("exiting")}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

export function ToastViewport() {
  const notifications = useSyncExternalStore(subscribeToToasts, getToasts)
  const [container, setContainer] = useState(() => document.querySelector("dialog[open]") || document.body)

  useEffect(() => {
    restorePendingToast()
  }, [])

  useEffect(() => {
    // Keep notifications inside the native modal's interactive top layer.
    const observer = new MutationObserver(() => {
      setContainer(document.querySelector("dialog[open]") || document.body)
    })
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] })
    return () => observer.disconnect()
  }, [])

  return createPortal(
    <aside className={styles.viewport} aria-label="Notificações">
      <div className={styles.group} role="status" aria-live="polite" aria-relevant="additions">
        {notifications.filter(({ type }) => type === "success").map((notification) => <Toast key={notification.id} notification={notification} />)}
      </div>
      <div className={styles.group} role="alert" aria-live="assertive" aria-relevant="additions">
        {notifications.filter(({ type }) => type === "error").map((notification) => <Toast key={notification.id} notification={notification} />)}
      </div>
    </aside>,
    container,
  )
}
