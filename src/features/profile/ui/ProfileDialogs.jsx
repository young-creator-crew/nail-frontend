import { useEffect, useRef, useState } from "react"
import { getAvailableTimes } from "../../../shared/api/services/appointmentApi"
import { createUserError, getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { formatCurrencyFromNumber, formatCurrencyMask, parseCurrencyMask } from "../../../shared/lib/currency"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { Modal } from "../../../shared/ui/modal/Modal"
import { Input } from "../../../shared/ui/text-input/Input"
import { formatAppointmentDate, formatAppointmentPrice } from "../model/appointment-display"
import { formatPhoneMask, MASKED_PHONE_PATTERN } from "../model/phone-number"
import { toast } from "../../../shared/ui/toast/toast"
import styles from "./ProfileDialogs.module.css"

const titles = {
  manage: "Gerenciar perfil",
  delete: "Desativar sua conta?",
  reschedule: "Remarcar agendamento",
  cancel: "Cancelar agendamento?",
  complete: "Concluir atendimento",
  confirm: "Confirmar agendamento?",
  no_show: "Marcar ausência?",
  admin_cancel: "Cancelar agendamento?",
}

function getTodayDateKey() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function isSundayDateKey(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false
  return new Date(`${dateKey}T12:00:00`).getDay() === 0
}

export function ProfileDialogs({
  mode,
  profile,
  appointment,
  onClose,
  onBack,
  onSave,
  onDeactivate,
  onCancel,
  onReschedule,
  onComplete,
  onAdminStatus,
  busy = false,
  returnFocusRef,
}) {
  const [draft, setDraft] = useState(() => ({
    name: profile?.name ?? "",
    phone: formatPhoneMask(profile?.phone ?? ""),
    date: appointment?.date ?? "",
    time: appointment?.time ?? "",
    finalValue: formatCurrencyFromNumber(appointment?.price),
  }))
  const [availability, setAvailability] = useState({ key: "", times: null, error: "" })
  const [availabilityVersion, setAvailabilityVersion] = useState(0)
  const [error, setError] = useState("")
  const submitting = useRef(false)
  const isDestructive = mode === "delete" || mode === "cancel" || mode === "admin_cancel" || mode === "no_show"
  const todayKey = getTodayDateKey()
  const validRescheduleDate = /^\d{4}-\d{2}-\d{2}$/.test(draft.date) && draft.date >= todayKey && !isSundayDateKey(draft.date)
  const shouldFetchAvailability = mode === "reschedule" && Boolean(appointment?.serviceId) && validRescheduleDate
  const availabilityKey = `${appointment?.id ?? ""}:${draft.date}:${availabilityVersion}`
  const availabilityReady = availability.key === availabilityKey
  const availabilityLoading = Boolean(shouldFetchAvailability && !availabilityReady)
  const availableTimes = availabilityReady ? availability.times : null
  const availabilityError = availabilityReady ? availability.error : ""
  const effectiveRescheduleTime = availableTimes?.includes(draft.time) ? draft.time : ""

  useEffect(() => {
    if (!shouldFetchAvailability) return undefined
    const controller = new AbortController()
    getAvailableTimes(appointment.serviceId, draft.date, controller.signal, appointment.id)
      .then((times) => {
        if (!controller.signal.aborted) {
          setAvailability({ key: availabilityKey, times, error: "" })
        }
      })
      .catch((loadError) => {
        if (!controller.signal.aborted) {
          setAvailability({
            key: availabilityKey,
            times: null,
            error: getUserErrorMessage(loadError, USER_ERROR_MESSAGES.loadFailed),
          })
        }
      })
    return () => controller.abort()
  }, [shouldFetchAvailability, appointment?.serviceId, appointment?.id, draft.date, availabilityKey])

  const submit = async (event) => {
    event.preventDefault()
    if (submitting.current || busy) return
    submitting.current = true
    setError("")
    try {
      if (mode === "manage") await onSave(draft)
      else if (mode === "delete" && onDeactivate) await onDeactivate()
      else if (mode === "cancel" && onCancel) await onCancel()
      else if (mode === "reschedule" && onReschedule) {
        if (!validRescheduleDate || !effectiveRescheduleTime) {
          throw createUserError(USER_ERROR_MESSAGES.invalidScheduleWindow)
        }
        await onReschedule({ date: draft.date, time: effectiveRescheduleTime })
      }
      else if (mode === "complete" && onComplete) {
        const parsedFinalValue = parseCurrencyMask(draft.finalValue)
        if (parsedFinalValue === null || !Number.isFinite(parsedFinalValue) || parsedFinalValue < 0 || parsedFinalValue > 99999999.99) {
          throw createUserError(USER_ERROR_MESSAGES.invalidPrice)
        }
        await onComplete(parsedFinalValue)
      }
      else if (mode === "confirm" && onAdminStatus) await onAdminStatus("CONFIRMED")
      else if (mode === "no_show" && onAdminStatus) await onAdminStatus("NO_SHOW")
      else if (mode === "admin_cancel" && onAdminStatus) await onAdminStatus("CANCELLED")
      else throw createUserError(USER_ERROR_MESSAGES.actionUnavailable)
    } catch (saveError) {
      const message = getUserErrorMessage(saveError, USER_ERROR_MESSAGES.generic)
      setError(message)
      toast.error(message)
    } finally {
      submitting.current = false
    }
  }

  const changeField = (field) => (event) => {
    const { value } = event.target
    setError("")
    setDraft((current) => {
      if (field === "date") return { ...current, date: value, time: "" }
      if (field === "finalValue") return { ...current, finalValue: formatCurrencyMask(value, current.finalValue) }
      return { ...current, [field]: value }
    })
  }

  return (
    <Modal
      title={titles[mode]}
      eyebrow={isDestructive ? "CONFIRMAR AÇÃO" : mode === "manage" ? "MINHA CONTA" : "AGENDAMENTO"}
      wide={isDestructive}
      busy={busy}
      onClose={onClose}
      returnFocusRef={returnFocusRef}
    >
      {mode === "manage" && (
        <form className={styles.form} onSubmit={submit}>
          <p className={styles.description}>Revise seus dados e salve as alterações.</p>
          <div>
            <Input
              label="Nome"
              value={draft.name}
              onChange={changeField("name")}
              autoComplete="name"
              maxLength={100}
              required
              disabled={busy}
              data-initial-focus
              aria-describedby="profile-name-help"
              className={styles.input}
            />
            <p className={styles.help} id="profile-name-help">O nome que aparece no seu perfil.</p>
          </div>
          <div>
            <Input
              label="Telefone"
              type="tel"
              inputMode="tel"
              value={draft.phone}
              onChange={(event) => setDraft((current) => ({ ...current, phone: formatPhoneMask(event.target.value) }))}
              autoComplete="tel"
              maxLength={22}
              pattern={MASKED_PHONE_PATTERN}
              placeholder="+55 (11) 99999-9999"
              required={Boolean(profile?.phone)}
              disabled={busy}
              aria-describedby="profile-phone-help"
              className={styles.input}
            />
            <p className={styles.help} id="profile-phone-help">Informe o código do país, DDD e número, por exemplo +55 (11) 99999-9999.</p>
          </div>
          <div>
            <Input label="E-mail" type="email" value={profile?.email ?? ""} autoComplete="email" disabled aria-describedby="profile-email-help" className={styles.input} />
            <p className={styles.help} id="profile-email-help">O e-mail da conta não pode ser alterado por esta rota.</p>
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <ButtonAction type="submit" className={styles.primary} disabled={busy}>
            {busy ? "Salvando alterações..." : "Salvar alterações"}
          </ButtonAction>
          <ButtonAction type="button" className={styles.danger} icon="" disabled={busy} onClick={() => onBack("delete")}>
            Desativar conta
          </ButtonAction>
        </form>
      )}

      {mode === "delete" && (
        <form className={styles.form} onSubmit={submit}>
          <p className={styles.description}>A conta será desativada e o acesso encerrado. Esta ação não exclui fisicamente o cadastro.</p>
          <div className={styles.warning} role="status">
            <strong>Agendamentos futuros serão cancelados.</strong>
            <p>Todos os seus agendamentos futuros em aberto serão cancelados automaticamente e os horários serão liberados na agenda.</p>
          </div>
          <div className={styles.actions}>
            <ButtonAction type="button" className={styles.safe} onClick={onClose} disabled={busy} data-initial-focus>Manter perfil</ButtonAction>
            <ButtonAction type="submit" className={styles.danger} icon="" disabled={busy || !onDeactivate}>
              {busy ? "Desativando conta..." : "Confirmar desativação"}
            </ButtonAction>
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </form>
      )}

      {(mode === "reschedule" || mode === "cancel") && (
        <form className={styles.form} onSubmit={submit}>
          <p className={styles.description}>
            {mode === "reschedule" ? "Escolha uma nova data e um dos horários disponíveis." : "Confira os dados antes de confirmar o cancelamento."}
          </p>
          {appointment && (
            <div className={styles.summary}>
              <strong>{appointment.service}</strong>
              <p>{formatAppointmentDate(appointment.date)} · {appointment.time} · {formatAppointmentPrice(appointment.price)}</p>
            </div>
          )}
          {mode === "reschedule" && (
            <>
              <div>
                <Input
                  label="Nova data"
                  type="date"
                  min={todayKey}
                  value={draft.date}
                  onChange={changeField("date")}
                  required
                  disabled={busy || !onReschedule}
                  className={styles.input}
                />
                <p className={styles.help}>Atendimentos disponíveis de segunda a sábado.</p>
              </div>
              <div className={styles.timeField}>
                <span className={styles.timeLabel}>Horários disponíveis</span>
                {!draft.date ? (
                  <p className={styles.help}>Selecione uma data para consultar os horários.</p>
                ) : draft.date < todayKey ? (
                  <p className={styles.error} role="alert">Escolha uma data a partir de hoje.</p>
                ) : isSundayDateKey(draft.date) ? (
                  <p className={styles.help} role="status">Não há atendimentos aos domingos. Escolha de segunda a sábado.</p>
                ) : availabilityLoading ? (
                  <p className={styles.help} role="status">Carregando horários disponíveis...</p>
                ) : availabilityError ? (
                  <p className={styles.error} role="alert">
                    {availabilityError}
                    <button
                      className={styles.retry}
                      type="button"
                      onClick={() => setAvailabilityVersion((current) => current + 1)}
                    >
                      Tentar novamente
                    </button>
                  </p>
                ) : availableTimes?.length === 0 ? (
                  <p className={styles.help} role="status">Nenhum horário disponível nesta data.</p>
                ) : (
                  <div className={styles.timeGrid} role="group" aria-label="Horários disponíveis para remarcação">
                    {availableTimes?.map((time) => {
                      const selected = effectiveRescheduleTime === time
                      return (
                        <button
                          key={time}
                          type="button"
                          className={`${styles.timeSlot} ${selected ? styles.timeSlotSelected : ""}`}
                          aria-pressed={selected}
                          disabled={busy}
                          onClick={() => {
                            setError("")
                            setDraft((current) => ({ ...current, time }))
                          }}
                        >
                          {time}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}
          {!(mode === "reschedule" ? onReschedule : onCancel) && (
            <p className={styles.warning} id="appointment-action-unavailable" role="status">
              {mode === "reschedule" ? "Remarcação indisponível" : "Cancelamento indisponível"}: a integração com os agendamentos ainda não está disponível.
            </p>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={mode === "cancel" ? styles.actions : styles.form}>
            {mode === "cancel" && <ButtonAction type="button" className={styles.safe} onClick={onClose} disabled={busy} data-initial-focus>Manter agendamento</ButtonAction>}
            <ButtonAction
              type="submit"
              className={mode === "cancel" ? styles.danger : styles.primary}
              disabled={busy
                || !(mode === "reschedule" ? onReschedule : onCancel)
                || (mode === "reschedule" && (availabilityLoading || !validRescheduleDate || !effectiveRescheduleTime))}
              aria-describedby={!(mode === "reschedule" ? onReschedule : onCancel) ? "appointment-action-unavailable" : undefined}
            >
              {mode === "reschedule" ? (busy ? "Remarcando..." : "Confirmar remarcação") : (busy ? "Cancelando..." : "Cancelar agendamento")}
            </ButtonAction>
            {mode === "reschedule" && <ButtonAction type="button" className={styles.secondary} icon="" disabled={busy} onClick={() => onBack("menu")} data-initial-focus>Voltar</ButtonAction>}
          </div>
        </form>
      )}

      {mode === "complete" && appointment && (
        <form className={styles.form} onSubmit={submit}>
          <div className={styles.summary}>
            <strong>Serviço realizado: {appointment.service}</strong>
            <p>Valor inicial: {formatAppointmentPrice(appointment.price)}</p>
            <p>{formatAppointmentDate(appointment.date)} · {appointment.time}</p>
          </div>
          <Input
            label="Valor final do atendimento"
            type="text"
            inputMode="numeric"
            maxLength={20}
            placeholder="R$ 0,00"
            required
            value={draft.finalValue}
            onChange={changeField("finalValue")}
            disabled={busy}
            data-initial-focus
            aria-describedby="complete-appointment-help"
            className={styles.input}
          />
          <p className={styles.help} id="complete-appointment-help">
            Ao concluir o atendimento, o valor informado será registrado automaticamente no financeiro.
          </p>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <ButtonAction type="submit" className={styles.primary} disabled={busy || !onComplete}>
            {busy ? "Concluindo atendimento..." : "Confirmar conclusão"}
          </ButtonAction>
        </form>
      )}

      {(mode === "confirm" || mode === "no_show" || mode === "admin_cancel") && appointment && (
        <form className={styles.form} onSubmit={submit}>
          <p className={styles.description}>
            {mode === "confirm"
              ? "Confirme que este agendamento está garantido na sua agenda."
              : mode === "no_show"
                ? "O atendimento será encerrado como ausência do cliente e não registrará receita no financeiro."
                : "O atendimento será cancelado e o horário ficará disponível novamente na agenda."}
          </p>
          <div className={styles.summary}>
            <strong>{appointment.service}</strong>
            <p>
              {appointment.clientName ? `${appointment.clientName} · ` : ""}
              {formatAppointmentDate(appointment.date)} · {appointment.time} · {formatAppointmentPrice(appointment.price)}
            </p>
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={isDestructive ? styles.actions : styles.form}>
            {isDestructive && (
              <ButtonAction type="button" className={styles.safe} onClick={onClose} disabled={busy} data-initial-focus>
                Manter agendamento
              </ButtonAction>
            )}
            <ButtonAction
              type="submit"
              className={isDestructive ? styles.danger : styles.primary}
              icon={isDestructive ? "" : undefined}
              disabled={busy || !onAdminStatus}
              data-initial-focus={!isDestructive ? true : undefined}
            >
              {mode === "confirm"
                ? (busy ? "Confirmando..." : "Confirmar agendamento")
                : mode === "no_show"
                  ? (busy ? "Registrando ausência..." : "Confirmar ausência")
                  : (busy ? "Cancelando..." : "Confirmar cancelamento")}
            </ButtonAction>
          </div>
        </form>
      )}
    </Modal>
  )
}
