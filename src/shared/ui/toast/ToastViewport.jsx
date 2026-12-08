import { useEffect, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { getToasts, restorePendingToast, subscribeToToasts, toast } from "./toast"
import styles from "./ToastViewport.module.css"

function Toast({ notification }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const paused = hovered || focused
  const { id, type, message } = notification

  useEffect(() => {
    if (paused || type === "error") return
    const timer = window.setTimeout(() => toast.dismiss(id), 6000)
    return () => window.clearTimeout(timer)
  }, [id, type, paused])

  return (
    <div
      className={`${styles.toast} ${type === "error" ? styles.error : ""}`}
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
      <button type="button" className={styles.close} aria-label={`Fechar notificação: ${message}`} onClick={() => toast.dismiss(id)}>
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
