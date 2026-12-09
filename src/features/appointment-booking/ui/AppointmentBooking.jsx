import { useEffect, useRef, useState } from "react"
import { getServiceById } from "../../../entities/service/api/serviceApi"
import { createAppointment, getAvailableTimes } from "../../../shared/api/services/appointmentApi"
import { getSessionUser } from "../../../shared/auth/session"
import { createUserError, getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { redirectWithToast, toast } from "../../../shared/ui/toast/toast"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { resolveProfileUserId } from "../../profile/model/client-profile"
import styles from "./AppointmentBooking.module.css"

const weekdayLabels = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" })
const dateFormatter = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" })
const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric" })
const weekdayFormatter = new Intl.DateTimeFormat("pt-BR", { weekday: "long" })
const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

function formatSummaryDate(date) {
  return shortDateFormatter.formatToParts(date)
    .filter(({ type }) => type !== "literal")
    .map(({ value }) => value.replace(/\.$/, ""))
    .join(" ")
}

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function getCalendarDays(month) {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstWeekday = new Date(year, monthIndex, 1).getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7
  return Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstWeekday + 1
    return day > 0 && day <= daysInMonth ? day : null
  })
}

export function AppointmentBooking() {
  const serviceId = new URLSearchParams(window.location.search).get("serviceId")
  const [serviceState, setServiceState] = useState({ id: null, data: null, error: "" })
  const [availability, setAvailability] = useState({ date: "", version: -1, times: null, error: "" })
  const [availabilityVersion, setAvailabilityVersion] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const submitLock = useRef(false)
  const calendarHeadingRef = useRef(null)
  const [today] = useState(() => new Date())
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState("")
  const [isConfirmed, setIsConfirmed] = useState(false)
  const calendarDays = getCalendarDays(visibleMonth)
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const dateKey = selectedDate ? getDateKey(selectedDate) : ""
  const service = serviceState.id === serviceId ? serviceState.data : null
  const currentAvailability = availability.date === dateKey && availability.version === availabilityVersion
  const timeLoading = Boolean(dateKey && service && !currentAvailability)
  const times = currentAvailability ? availability.times : null
  const userId = resolveProfileUserId(getSessionUser())

  useEffect(() => {
    if (!serviceId) return
    const controller = new AbortController()
    getServiceById(serviceId, { signal: controller.signal }).then((result) => {
      if (!result?.active || !result?.idNailService || typeof result.serviceName !== "string"
        || !Array.isArray(result.options) || !Number.isFinite(result.options[0]?.price)) {
        throw createUserError("Este serviço não está disponível para agendamento no momento.")
      }
      if (!controller.signal.aborted) setServiceState({ id: serviceId, data: result, error: "" })
    }).catch((error) => {
      if (!controller.signal.aborted) setServiceState({ id: serviceId, data: null, error: getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed) })
    })
    return () => controller.abort()
  }, [serviceId])

  useEffect(() => {
    if (!service || !dateKey) return
    const controller = new AbortController()
    getAvailableTimes(service.idNailService, dateKey, controller.signal).then((result) => {
      if (!controller.signal.aborted) setAvailability({ date: dateKey, version: availabilityVersion, times: result, error: "" })
    }).catch((error) => {
      if (!controller.signal.aborted) setAvailability({ date: dateKey, version: availabilityVersion, times: null, error: getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed) })
    })
    return () => controller.abort()
  }, [service, dateKey, availabilityVersion])

  const changeMonth = (offset) => {
    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + offset, 1))
    setSelectedDate(null)
    setSelectedTime("")
    setIsConfirmed(false)
    setErrorMessage("")
  }

  const selectDate = (date) => {
    setSelectedDate(date)
    setSelectedTime("")
    setIsConfirmed(false)
    setErrorMessage("")
  }

  const resetDate = () => {
    setSelectedDate(null)
    setSelectedTime("")
    setIsConfirmed(false)
    setErrorMessage("")
    calendarHeadingRef.current?.focus()
  }

  const handleConfirm = async () => {
    if (submitLock.current || !service || !dateKey || !selectedTime) return
    const currentUserId = resolveProfileUserId(getSessionUser())
    if (!currentUserId || currentUserId !== userId) {
      setErrorMessage(USER_ERROR_MESSAGES.loginRequired)
      toast.error(USER_ERROR_MESSAGES.loginRequired)
      return
    }
    submitLock.current = true
    setSubmitting(true)
    setErrorMessage("")
    try {
      await createAppointment({ userId: currentUserId, serviceId: service.idNailService, date: dateKey, time: selectedTime })
      if (resolveProfileUserId(getSessionUser()) !== currentUserId) throw createUserError(USER_ERROR_MESSAGES.sessionChanged)
      setIsConfirmed(true)
      const targetAgenda = getSessionUser()?.userType === "ADMIN" ? "/admin/agenda" : "/agenda"
      redirectWithToast(targetAgenda, "Agendamento confirmado com sucesso.")
    } catch (error) {
      const message = getUserErrorMessage(error, USER_ERROR_MESSAGES.generic)
      setErrorMessage(message)
      toast.error(message)
      setSelectedTime("")
      setAvailabilityVersion((current) => current + 1)
    } finally {
      submitLock.current = false
      setSubmitting(false)
    }
  }

  if (!serviceId) return <p className={styles.timePrompt}>Escolha um serviço no <a href="/servicos">catálogo de serviços</a> para agendar.</p>
  if (serviceState.id !== serviceId) return <p role="status">Carregando serviço...</p>
  if (serviceState.error) return <p role="alert">{serviceState.error} <a href="/servicos">Voltar aos serviços</a></p>

  return (
    <section className={styles.booking} aria-label="Escolha a data do atendimento">
      <article className={styles.serviceSummary} aria-label="Serviço selecionado">
        <p className={styles.serviceEyebrow}>Seu serviço</p>
        {service.photoUrl ? <img className={styles.serviceImage} src={service.photoUrl} alt={service.serviceName} /> : <div className={styles.serviceImage} aria-hidden="true" />}
        <div className={styles.serviceText}>
          <h2 className={styles.serviceName}>{service.serviceName}</h2>
          <strong className={styles.servicePrice}>{currencyFormatter.format(service.options[0].price)}</strong>
        </div>
      </article>

      <section className={styles.calendarSection} aria-labelledby="calendar-heading">
        <h2 className={styles.sectionTitle} id="calendar-heading" ref={calendarHeadingRef} tabIndex={-1}>Escolha uma data</h2>
        <div className={styles.monthNavigation}>
          <button className={styles.monthButton} type="button" aria-label="Mês anterior" disabled={visibleMonth <= currentMonth || submitting} onClick={() => changeMonth(-1)}><span aria-hidden="true">‹</span></button>
          <h3 className={styles.monthTitle} aria-live="polite">{monthFormatter.format(visibleMonth)}</h3>
          <button className={styles.monthButton} type="button" aria-label="Próximo mês" disabled={submitting} onClick={() => changeMonth(1)}><span aria-hidden="true">›</span></button>
        </div>
        <div className={styles.calendar} role="group" aria-label="Calendário">
          {weekdayLabels.map((weekday) => <div className={styles.weekday} aria-hidden="true" key={weekday}>{weekday}</div>)}
          {calendarDays.map((day, index) => {
            if (day === null) return <span className={styles.emptyDay} aria-hidden="true" key={`empty-${index}`} />
            const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day)
            const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate())
            const isUnavailable = isPast || date.getDay() === 0
            const isSelected = selectedDate && getDateKey(selectedDate) === getDateKey(date)
            return (
              <div className={styles.dayCell} key={getDateKey(date)}>
                <button
                  className={`${styles.dayButton} ${isUnavailable ? styles.dayUnavailable : ""} ${isSelected ? styles.daySelected : ""}`}
                  type="button"
                  aria-label={dateFormatter.format(date)}
                  aria-pressed={Boolean(isSelected)}
                  aria-current={getDateKey(today) === getDateKey(date) ? "date" : undefined}
                  disabled={isUnavailable || submitting}
                  onClick={() => selectDate(date)}
                >{day}</button>
              </div>
            )
          })}
        </div>
        <p className={styles.availabilityNote}><span aria-hidden="true" />Atendimentos de segunda a sábado</p>
      </section>

      <section className={styles.timeSection} aria-labelledby="times-heading">
        <h2 className={styles.sectionTitle} id="times-heading">Horários disponíveis</h2>
        {selectedDate ? (
          <div className={styles.timeOptions}>
            <div className={styles.selectedDate}>
              <strong>{dateFormatter.format(selectedDate)}</strong>
              <button type="button" className={styles.changeDate} onClick={resetDate} disabled={submitting}>Alterar data</button>
            </div>
            <p className={styles.timePrompt}>{weekdayFormatter.format(selectedDate)} · Selecione um horário.</p>
            <div className={styles.timeList} aria-label="Horários disponíveis">
              {times?.map((time) => (
                <button className={`${styles.timeButton} ${selectedTime === time ? styles.timeSelected : ""}`} type="button" aria-pressed={selectedTime === time} key={time} disabled={submitting} onClick={() => { setSelectedTime(time); setIsConfirmed(false) }}>{time}</button>
              ))}
            </div>
            {timeLoading && <p role="status">Carregando horários...</p>}
            {currentAvailability && availability.error && <p className={styles.error} role="alert">{availability.error} <button className={styles.retry} type="button" onClick={() => setAvailabilityVersion((current) => current + 1)}>Tentar novamente</button></p>}
            {times?.length === 0 && <p className={styles.datePlaceholder} role="status">Nenhum horário disponível nesta data.</p>}
          </div>
        ) : (
          <>
            <p className={styles.timePrompt}>Selecione uma data para ver os horários.</p>
            <p className={styles.datePlaceholder}>Nenhuma data selecionada</p>
          </>
        )}
        <div className={styles.confirmation}>
          {selectedDate && selectedTime && (
            <div className={styles.appointmentSummary} aria-label="Resumo do agendamento">
              <p className={styles.serviceEyebrow}>Seu agendamento</p>
              <div className={styles.summaryDate}>
                <strong>{formatSummaryDate(selectedDate)}</strong>
                <span>{weekdayFormatter.format(selectedDate)}</span>
              </div>
              <strong className={styles.summaryTime}>{selectedTime}</strong>
            </div>
          )}
          <ButtonAction className={styles.confirmButton} disabled={!selectedDate || !selectedTime || isConfirmed || submitting || !userId || timeLoading} onClick={handleConfirm}>
            {submitting ? "Confirmando..." : isConfirmed ? "Agendamento confirmado" : "Confirmar agendamento"}
          </ButtonAction>
          {!userId && <p className={styles.timePrompt}>Entre na sua conta para agendar: <a className={styles.textLink} href="/entrar">Entrar</a>.</p>}
          {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}
          <p className={styles.reservationNote} role="status" aria-live="polite">
            {isConfirmed && selectedDate && selectedTime ? `Horário de ${selectedTime} em ${dateFormatter.format(selectedDate)} reservado.` : "O horário será reservado após a confirmação."}
          </p>
          {isConfirmed && <a className={styles.textLink} href="/agenda">Ver minha agenda</a>}
        </div>
      </section>
    </section>
  )
}
