import { useId, useState } from "react"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { CalendarIcon } from "../../../shared/ui/icons/Icons"
import { Pagination } from "../../../shared/ui/pagination/Pagination"
import { formatAppointmentDate, formatAppointmentPrice } from "../model/appointment-display"
import { AppointmentActionsPopover } from "./AppointmentActionsPopover"
import styles from "./AppointmentTable.module.css"

export function AppointmentTable({ appointments, history = false, isAdmin = false, agendaHref, onAction, onComplete, activeAppointmentId, onCloseActions, returnFocusRef }) {
  const headingId = useId()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const unavailable = appointments === null
  const totalItems = appointments?.length ?? 0
  const currentPage = Math.min(page, Math.max(1, Math.ceil(totalItems / pageSize)))
  const visibleAppointments = appointments?.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const title = history ? "Histórico de agendamentos" : "Próximos agendamentos"
  const showSchedule = !isAdmin && !history && !unavailable && (appointments.length > 0 || Boolean(agendaHref))

  const changePage = (nextPage) => {
    onCloseActions?.()
    setPage(nextPage)
  }

  const changePageSize = (nextSize) => {
    onCloseActions?.()
    setPageSize(nextSize)
    setPage(1)
  }

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.heading}>
        <div className={styles.title}>
          <h2 id={headingId}>{title}</h2>
          {!unavailable && <span className={styles.count} aria-label={`${appointments.length} agendamentos`}>{appointments.length}</span>}
        </div>
        {!history && (showSchedule || agendaHref) && (
          <div className={`${styles.actions} ${agendaHref ? styles.profileActions : ""}`}>
            {showSchedule && <ButtonAction className={styles.schedule} href="/servicos">Agendar</ButtonAction>}
            {agendaHref && <ButtonAction className={styles.schedule} href={agendaHref}>Ver minha agenda</ButtonAction>}
          </div>
        )}
      </div>
      {unavailable || appointments.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.calendar}><CalendarIcon /></div>
          <div className={styles.emptyText}>
            <h3>{unavailable ? "Agendamentos indisponíveis no momento." : history
              ? isAdmin ? "O histórico de clientes está vazio." : "Seu histórico está vazio."
              : isAdmin ? "Nenhum próximo agendamento de clientes." : "Você ainda não tem próximos agendamentos."}</h3>
            <p>{unavailable
              ? "A integração com os agendamentos ainda não está disponível."
              : isAdmin
                ? "As reservas de todos os clientes aparecerão aqui conforme a data e o status."
                : history
                ? "Depois do seu primeiro cuidado, seus agendamentos aparecerão aqui."
                : "Escolha um serviço para encontrar um horário."}</p>
          </div>
          {!isAdmin && !history && !showSchedule && <ButtonAction className={styles.schedule} href="/servicos">Agendar</ButtonAction>}
        </div>
      ) : (
        <div className={styles.tablePanel}>
          <table className={styles.table} aria-labelledby={headingId}>
            <thead>
              <tr>
                <th scope="col">Data e horário</th>
                {isAdmin && <th scope="col">Cliente</th>}
                <th scope="col">Serviço</th>
                <th scope="col">Valor</th>
                <th scope="col">Status</th>
                {!history && onAction && <th scope="col"><span className={styles.srOnly}>Ações</span></th>}
                {history && onComplete && <th scope="col"><span className={styles.srOnly}>Ações</span></th>}
              </tr>
            </thead>
            <tbody>
              {visibleAppointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td data-label="Data e horário">
                    <time dateTime={`${appointment.date}T${appointment.time}`}>
                      <strong>{formatAppointmentDate(appointment.date)}</strong>
                      <span className={styles.time}>{appointment.time}</span>
                    </time>
                  </td>
                  {isAdmin && <td data-label="Cliente"><strong>{appointment.clientName || (appointment.userId != null ? `Cliente #${appointment.userId}` : "Cliente não informado")}</strong></td>}
                  <td data-label="Serviço"><strong>{appointment.service}</strong></td>
                  <td data-label="Valor"><strong>{formatAppointmentPrice(appointment.price)}</strong></td>
                  <td data-label="Status">
                    <span className={`${styles.status} ${appointment.status === "Cancelado" ? styles.cancelled : ""}`}>{appointment.status}</span>
                  </td>
                  {!history && onAction && (
                    <td className={styles.actionCell}>
                      <button
                        className={styles.more}
                        type="button"
                        aria-label={`Mais opções para ${appointment.service}`}
                        aria-expanded={activeAppointmentId === appointment.id}
                        aria-controls={activeAppointmentId === appointment.id ? `${headingId}-actions` : undefined}
                        onClick={(event) => onAction("menu", appointment, event.currentTarget)}
                      >
                        <span aria-hidden="true">⋯</span>
                      </button>
                      {activeAppointmentId === appointment.id && (
                        <AppointmentActionsPopover
                          id={`${headingId}-actions`}
                          onSelect={(type) => onAction(type, appointment)}
                          onClose={onCloseActions}
                          returnFocusRef={returnFocusRef}
                        />
                      )}
                    </td>
                  )}
                  {history && onComplete && (
                    <td className={styles.actionCell}>
                      {["SCHEDULED", "CONFIRMED"].includes(appointment.statusCode) && (
                        <button
                          className={styles.complete}
                          type="button"
                          onClick={(event) => onComplete("complete", appointment, event.currentTarget)}
                          aria-label={`Concluir atendimento de ${appointment.service} em ${formatAppointmentDate(appointment.date)} às ${appointment.time}`}
                        >
                          Concluir
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={currentPage}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={changePage}
            onPageSizeChange={changePageSize}
            label={`Paginação: ${title}`}
          />
        </div>
      )}
    </section>
  )
}
