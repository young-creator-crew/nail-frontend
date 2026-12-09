import { useRef, useState } from "react"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { Modal } from "../../../shared/ui/modal/Modal"
import { Input } from "../../../shared/ui/text-input/Input"
import { formatAppointmentDate, formatAppointmentPrice } from "../model/appointment-display"
import { normalizePhoneInput } from "../model/phone-number"
import { toast } from "../../../shared/ui/toast/toast"
import styles from "./ProfileDialogs.module.css"

const titles = {
  manage: "Gerenciar perfil",
  delete: "Desativar sua conta?",
  reschedule: "Remarcar agendamento",
  cancel: "Cancelar agendamento?",
  complete: "Concluir atendimento",
}

export function ProfileDialogs({ mode, profile, appointment, onClose, onBack, onSave, onDeactivate, onCancel, onReschedule, onComplete, busy = false, returnFocusRef }) {
  const [draft, setDraft] = useState(() => ({
    name: profile?.name ?? "",
    phone: profile?.phone ?? "",
    date: appointment?.date ?? "",
    time: appointment?.time ?? "",
    finalValue: "",
  }))
  const [error, setError] = useState("")
  const submitting = useRef(false)
  const isDestructive = mode === "delete" || mode === "cancel"

  const submit = async (event) => {
    event.preventDefault()
    if (submitting.current || busy) return
    submitting.current = true
    setError("")
    try {
      if (mode === "manage") await onSave(draft)
      else if (mode === "delete" && onDeactivate) await onDeactivate()
      else if (mode === "cancel" && onCancel) await onCancel()
      else if (mode === "reschedule" && onReschedule) await onReschedule({ date: draft.date, time: draft.time })
      else if (mode === "complete" && onComplete) {
        if (!/^\d{1,8}(\.\d{1,2})?$/.test(draft.finalValue)) {
          throw new Error("Informe um valor entre R$ 0,00 e R$ 99.999.999,99, com até duas casas decimais.")
        }
        await onComplete(Number(draft.finalValue))
      }
      else throw new Error("Esta ação ainda não está disponível.")
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Não foi possível atualizar os dados."
      setError(message)
      toast.error(message)
    } finally {
      submitting.current = false
    }
  }

  const changeField = (field) => (event) => {
    setDraft((current) => ({ ...current, [field]: event.target.value }))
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
            <Input label="Nome" value={draft.name} onChange={changeField("name")} autoComplete="name" required disabled={busy} data-initial-focus aria-describedby="profile-name-help" className={styles.input} />
            <p className={styles.help} id="profile-name-help">O nome que aparece no seu perfil.</p>
          </div>
          <div>
            <Input
              label="Telefone"
              type="tel"
              inputMode="tel"
              value={draft.phone}
              onChange={(event) => setDraft((current) => ({ ...current, phone: normalizePhoneInput(event.target.value) }))}
              autoComplete="tel"
              maxLength={16}
              pattern={"\\+[1-9][0-9]{1,14}"}
              placeholder="+5511999999999"
              disabled={busy}
              aria-describedby="profile-phone-help"
              className={styles.input}
            />
            <p className={styles.help} id="profile-phone-help">Informe o código do país, DDD e número, por exemplo +5511999999999.</p>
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
            <strong>A autenticação recente é necessária.</strong>
            <p>Se sua última autenticação foi há mais de cinco minutos, entre novamente antes de confirmar.</p>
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
            {mode === "reschedule" ? "Escolha uma nova data e um novo horário." : "Confira os dados antes de confirmar o cancelamento."}
          </p>
          {appointment && (
            <div className={styles.summary}>
              <strong>{appointment.service}</strong>
              <p>{formatAppointmentDate(appointment.date)} · {appointment.time} · {formatAppointmentPrice(appointment.price)}</p>
            </div>
          )}
          {mode === "reschedule" && (
            <>
              <Input label="Nova data" type="date" value={draft.date} onChange={changeField("date")} required disabled={busy || !onReschedule} className={styles.input} />
              <Input label="Novo horário" type="time" value={draft.time} onChange={changeField("time")} required disabled={busy || !onReschedule} className={styles.input} />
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
            <ButtonAction type="submit" className={mode === "cancel" ? styles.danger : styles.primary} disabled={busy || !(mode === "reschedule" ? onReschedule : onCancel)} aria-describedby={!(mode === "reschedule" ? onReschedule : onCancel) ? "appointment-action-unavailable" : undefined}>
              {mode === "reschedule" ? "Confirmar remarcação" : "Cancelar agendamento"}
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
            label="Valor final do atendimento (R$)"
            type="number"
            inputMode="decimal"
            min="0"
            max="99999999.99"
            step="0.01"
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
    </Modal>
  )
}
