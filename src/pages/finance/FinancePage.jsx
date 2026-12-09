import { useEffect, useId, useState } from "react"
import { resolveProfileUserId } from "../../features/profile/model/client-profile"
import { getFinance } from "../../shared/api/services/financeApi"
import { getSessionUser } from "../../shared/auth/session"
import { getUserErrorMessage, USER_ERROR_MESSAGES } from "../../shared/errors/userMessages"
import { ButtonAction } from "../../shared/ui/button-action/ButtonAction"
import { CalendarIcon, WalletIcon } from "../../shared/ui/icons/Icons"
import { Pagination } from "../../shared/ui/pagination/Pagination"
import { FinanceSkeleton } from "../../shared/ui/skeleton/Skeleton"
import { Input } from "../../shared/ui/text-input/Input"
import styles from "./FinancePage.module.css"

const moneyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
const dateFormatter = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
const months = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label: new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(2020, index, 1))),
}))

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

function FinanceReport({ userId }) {
  const [initialYear, initialMonth] = currentMonth().split("-")
  const [yearValue, setYearValue] = useState(initialYear)
  const [monthValue, setMonthValue] = useState(initialMonth)
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const monthId = useId()
  const year = Number(yearValue)
  const month = Number(monthValue)
  const validYear = /^\d{4}$/.test(yearValue) && year >= 1000 && year <= 9998
  const validMonth = /^([0][1-9]|1[0-2])$/.test(monthValue)
  const validPeriod = validYear && validMonth
  const requestKey = `${userId}:${yearValue}-${monthValue}:${version}`
  const current = result?.key === requestKey

  useEffect(() => {
    if (!validPeriod) return undefined
    const controller = new AbortController()
    getFinance(userId, month, year, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, data, error: "" })
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: null,
            error: getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed),
          })
        }
      })
    return () => controller.abort()
  }, [userId, month, year, requestKey, validPeriod])

  const revenues = current ? result.data?.revenues : null
  const currentPage = Math.min(page, Math.max(1, Math.ceil((revenues?.length ?? 0) / pageSize)))
  const visible = revenues?.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <>
      <div className={styles.period}>
        <div className={styles.periodControls}>
          <div className={styles.monthField}>
            <label htmlFor={monthId}>Mês</label>
            <select
              id={monthId}
              className={styles.periodSelect}
              value={monthValue}
              onChange={(event) => {
                setMonthValue(event.target.value)
                setPage(1)
              }}
            >
              {months.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
          <Input
            label="Ano"
            type="number"
            min="1000"
            max="9998"
            step="1"
            inputMode="numeric"
            value={yearValue}
            onChange={(event) => {
              setYearValue(event.target.value)
              setPage(1)
            }}
            required
          />
        </div>
        <p>As receitas são agrupadas pela data de conclusão do atendimento.</p>
      </div>
      {!validPeriod ? (
        <p className={styles.error} role="alert">Selecione um mês e ano válidos.</p>
      ) : !current ? (
        <FinanceSkeleton />
      ) : result.error ? (
        <section className={styles.state}>
          <p className={styles.error} role="alert">{result.error}</p>
          <ButtonAction onClick={() => setVersion((previous) => previous + 1)}>Tentar novamente</ButtonAction>
        </section>
      ) : (
        <>
          <section className={styles.metrics} aria-label="Indicadores financeiros">
            <article className={`${styles.metric} ${styles.highlight}`}>
              <div><span>Faturamento mensal</span><WalletIcon /></div>
              <strong>{moneyFormatter.format(result.data.summary.totalRevenue)}</strong>
              <p>Receitas dos atendimentos concluídos</p>
            </article>
            <article className={styles.metric}>
              <div><span>Atendimentos realizados</span><CalendarIcon /></div>
              <strong>{result.data.summary.completedAppointments}</strong>
              <p>Atendimentos com receita no período</p>
            </article>
          </section>
          <section aria-labelledby="finance-history-title">
            <div className={styles.heading}>
              <h2 id="finance-history-title">Histórico de receitas</h2>
              <span>{revenues.length} {revenues.length === 1 ? "receita" : "receitas"}</span>
            </div>
            {revenues.length === 0 ? (
              <div className={styles.empty}>
                <h3>Nenhuma receita neste período</h3>
                <p>As receitas aparecerão aqui após a conclusão dos atendimentos.</p>
              </div>
            ) : (
              <div className={styles.tablePanel}>
                <table className={styles.table}>
                  <thead>
                    <tr><th scope="col">Data de conclusão</th><th scope="col">Serviço</th><th scope="col">Valor final</th></tr>
                  </thead>
                  <tbody>
                    {visible.map((revenue) => (
                      <tr key={revenue.id}>
                        <td data-label="Data de conclusão"><time dateTime={revenue.completedAt}>{dateFormatter.format(new Date(`${revenue.completedAt.slice(0, 10)}T12:00:00`))}</time></td>
                        <td data-label="Serviço"><strong>{revenue.serviceName}</strong></td>
                        <td data-label="Valor final"><strong>{moneyFormatter.format(revenue.finalValue)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination
                  page={currentPage}
                  pageSize={pageSize}
                  totalItems={revenues.length}
                  onPageChange={setPage}
                  onPageSizeChange={(size) => { setPageSize(size); setPage(1) }}
                  label="Paginação: histórico de receitas"
                />
              </div>
            )}
          </section>
          <p className={styles.notice}>O faturamento é um indicador gerencial e não confirma o recebimento bancário.</p>
        </>
      )}
    </>
  )
}

export function FinancePage() {
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const isAdmin = Boolean(userId && session?.userType === "ADMIN")

  useEffect(() => {
    const restoreSession = () => setSession(getSessionUser())
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)
    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header>
          <p className={styles.eyebrow}>ESPAÇO DA PROFISSIONAL</p>
          <h1>Financeiro</h1>
          <p className={styles.description}>Acompanhe as receitas dos seus atendimentos.</p>
        </header>
        {!isAdmin ? (
          <section className={styles.state} aria-label="Acesso ao financeiro">
            <h2>Financeiro exclusivo para administradores</h2>
            <p role="alert">Entre com uma conta administrativa para consultar as receitas.</p>
            <ButtonAction href="/entrar">Entrar na minha conta</ButtonAction>
          </section>
        ) : <FinanceReport key={userId} userId={userId} />}
      </div>
    </main>
  )
}
