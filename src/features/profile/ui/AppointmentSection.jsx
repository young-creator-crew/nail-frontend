import { useEffect, useRef, useState } from "react"
import {
  cancelAppointment,
  completeAppointment,
  listAllAppointments,
  listAppointments,
  rescheduleAppointment,
  updateAppointmentStatus,
} from "../../../shared/api/services/appointmentApi"
import { getSessionUser } from "../../../shared/auth/session"
import { createUserError, getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { toast } from "../../../shared/ui/toast/toast"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { TableSkeleton } from "../../../shared/ui/skeleton/Skeleton"
import { resolveProfileUserId } from "../model/client-profile"
import { AppointmentTable } from "./AppointmentTable"
import { ProfileDialogs } from "./ProfileDialogs"
import styles from "./AppointmentSection.module.css"

const adminStatusMessages = {
  CONFIRMED: "Agendamento confirmado.",
  NO_SHOW: "Ausência do cliente registrada.",
  CANCELLED: "Agendamento cancelado.",
}

export function AppointmentSection({ userId, isAdmin = false, includeHistory = false, agendaHref }) {
  const [state, setState] = useState({ userId: null, version: -1, upcoming: null, history: null, error: "" })
  const [version, setVersion] = useState(0)
  const [overlay, setOverlay] = useState(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")
  const returnFocusRef = useRef(null)
  const current = state.userId === userId && state.isAdmin === isAdmin
    && state.includeHistory === includeHistory && state.version === version

  useEffect(() => {
    const controller = new AbortController()
    const list = (view) => isAdmin
      ? listAllAppointments(userId, view, controller.signal)
      : listAppointments(userId, view, controller.signal)

    Promise.all([
      list("upcoming"),
      includeHistory ? list("history") : null,
    ]).then(([upcoming, history]) => {
      if (!controller.signal.aborted) {
        setState({ userId, isAdmin, includeHistory, version, upcoming, history, error: "" })
      }
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setState({
          userId, isAdmin, includeHistory, version, upcoming: null, history: null,
          error: getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed),
        })
      }
    })

    return () => controller.abort()
  }, [userId, isAdmin, includeHistory, version])

  const openOverlay = (type, appointment, trigger) => {
    if (!appointment?.id) {
      setFeedback(USER_ERROR_MESSAGES.notFound)
      toast.error(USER_ERROR_MESSAGES.notFound)
      return
    }
    if (trigger) returnFocusRef.current = trigger
    setFeedback("")
    setOverlay((previous) => previous?.type === "menu" && type === "menu" && previous.appointment.id === appointment.id
      ? null
      : { type, appointment })
  }

  const closeOverlay = () => {
    if (!saving) setOverlay(null)
  }

  const changeAppointment = async (type, values) => {
    if (!overlay?.appointment?.id || resolveProfileUserId(getSessionUser()) !== userId) {
      throw createUserError(USER_ERROR_MESSAGES.sessionChanged)
    }
    const isAdminAction = type === "complete" || type === "admin_status"
    if (isAdminAction && (!isAdmin || getSessionUser()?.userType !== "ADMIN")) {
      throw createUserError(USER_ERROR_MESSAGES.unauthorized)
    }
    setSaving(true)
    try {
      if (type === "cancel") await cancelAppointment(overlay.appointment.id)
      else if (type === "complete") await completeAppointment(overlay.appointment.id, userId, values)
      else if (type === "admin_status") await updateAppointmentStatus(overlay.appointment.id, userId, { status: values })
      else await rescheduleAppointment(overlay.appointment.id, values)
      if (resolveProfileUserId(getSessionUser()) !== userId) {
        throw createUserError(USER_ERROR_MESSAGES.sessionChanged)
      }
      setOverlay(null)
      const message = type === "cancel" ? "Agendamento cancelado."
        : type === "complete" ? "Atendimento concluído e receita registrada."
          : type === "admin_status" ? (adminStatusMessages[values] || "Status do agendamento atualizado.")
            : "Agendamento remarcado."
      setFeedback(message)
      toast.success(message)
      setVersion((previous) => previous + 1)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.section}>
      {feedback && <p className={styles.feedback} role="status">{feedback}</p>}
      {!current ? <TableSkeleton rows={includeHistory ? 5 : 3} /> : state.error ? (
        <section className={styles.state}>
          <p className={styles.error} role="alert">{state.error}</p>
          <ButtonAction onClick={() => setVersion((previous) => previous + 1)}>Tentar novamente</ButtonAction>
        </section>
      ) : (
        <>
          <AppointmentTable
            appointments={state.upcoming}
            isAdmin={isAdmin}
            agendaHref={agendaHref}
            onAction={openOverlay}
            activeAppointmentId={overlay?.type === "menu" ? overlay.appointment.id : null}
            onCloseActions={closeOverlay}
            returnFocusRef={returnFocusRef}
          />
          {includeHistory && (
            <AppointmentTable
              appointments={state.history}
              isAdmin={isAdmin}
              history
              onAction={isAdmin ? openOverlay : undefined}
              activeAppointmentId={overlay?.type === "menu" ? overlay.appointment.id : null}
              onCloseActions={closeOverlay}
              returnFocusRef={returnFocusRef}
            />
          )}
        </>
      )}
      {overlay && overlay.type !== "menu" && (
        <ProfileDialogs
          mode={overlay.type}
          appointment={overlay.appointment}
          onClose={closeOverlay}
          onBack={(type) => setOverlay((previous) => ({ ...previous, type }))}
          onCancel={() => changeAppointment("cancel")}
          onReschedule={(values) => changeAppointment("reschedule", values)}
          onComplete={(value) => changeAppointment("complete", value)}
          onAdminStatus={(status) => changeAppointment("admin_status", status)}
          busy={saving}
          returnFocusRef={returnFocusRef}
        />
      )}
    </div>
  )
}
