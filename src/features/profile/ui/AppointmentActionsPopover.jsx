import { useEffect, useRef } from "react"
import styles from "./AppointmentActionsPopover.module.css"

const defaultActions = [
  { type: "reschedule", label: "Remarcar" },
  { type: "cancel", label: "Cancelar", danger: true },
]

export function AppointmentActionsPopover({ id, actions = defaultActions, onSelect, onClose, returnFocusRef }) {
  const popoverRef = useRef(null)

  useEffect(() => {
    const popover = popoverRef.current
    popover.querySelector("button")?.focus()
    const closeOutside = (event) => {
      if (!popover.contains(event.target) && !returnFocusRef?.current?.contains(event.target)) onClose()
    }
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        returnFocusRef?.current?.focus()
      }
    }
    document.addEventListener("pointerdown", closeOutside)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("pointerdown", closeOutside)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [onClose, returnFocusRef])

  return (
    <div id={id} ref={popoverRef} className={styles.popover} role="group" aria-label="Ações do agendamento">
      <p>AÇÕES DO AGENDAMENTO</p>
      {actions.map((action) => (
        <button
          key={action.type}
          className={action.danger ? styles.cancel : undefined}
          type="button"
          onClick={() => onSelect(action.type)}
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}
