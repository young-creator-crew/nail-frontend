import { useEffect, useMemo, useRef, useState } from "react"
import { Chart, registerables } from "chart.js"
import { getAdminDashboard } from "../../../entities/dashboard/api/dashboardApi"
import { getSessionUser } from "../../../shared/auth/session"
import { createUserError, getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { DashboardSkeleton } from "../../../shared/ui/skeleton/Skeleton"
import { resolveProfileUserId } from "../../profile/model/client-profile"
import styles from "./AdminDashboard.module.css"

Chart.register(...registerables)

function formatDateToApi(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function parseApiDate(value) {
  return new Date(`${value}T00:00:00`)
}

function formatShortDate(value) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(parseApiDate(value))
}

function formatWeekDay(value) {
  const formatted = new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(parseApiDate(value))
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

function formatMoney(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
}

function getInitialPeriod() {
  const endDate = new Date()
  const startDate = new Date(endDate)
  startDate.setDate(endDate.getDate() - 14)

  return {
    startDate: formatDateToApi(startDate),
    endDate: formatDateToApi(endDate),
  }
}

function normalizeDashboardResponse(response, period) {
  const rawDaily = Array.isArray(response?.appointmentsByDay)
    ? response.appointmentsByDay
    : Array.isArray(response?.daily)
      ? response.daily
      : null

  if (!rawDaily) throw createUserError(USER_ERROR_MESSAGES.loadFailed)

  const daily = rawDaily
    .map((entry) => {
      const created = entry?.created ?? (
        entry?.scheduled != null && entry?.confirmed != null && entry?.completed != null && entry?.cancelled != null
          ? Number(entry.scheduled) + Number(entry.confirmed) + Number(entry.completed) + Number(entry.cancelled)
          : null
      )
      if (!entry?.date || created == null || entry.completed == null || entry.cancelled == null) {
        throw createUserError(USER_ERROR_MESSAGES.loadFailed)
      }

      const values = [created, entry.completed, entry.cancelled].map(Number)
      if (values.some((value) => !Number.isFinite(value)) || Number.isNaN(parseApiDate(entry.date).getTime())) {
        throw createUserError(USER_ERROR_MESSAGES.loadFailed)
      }

      return {
        date: entry.date,
        created: values[0],
        completed: values[1],
        cancelled: values[2],
      }
    })

  const sortedDaily = [...daily].sort((a, b) => parseApiDate(a.date) - parseApiDate(b.date))
  const cancelledTotal = sortedDaily.reduce((total, item) => total + item.cancelled, 0)
  const completedRevenue = response?.kpis?.completedRevenue == null ? null : Number(response.kpis.completedRevenue)
  const cancellationRate = response?.kpis?.cancellationRate == null ? null : Number(response.kpis.cancellationRate)

  if (!Number.isFinite(completedRevenue) || !Number.isFinite(cancellationRate)) {
    throw createUserError(USER_ERROR_MESSAGES.loadFailed)
  }

  const weekdayStats = sortedDaily.reduce((acc, day) => {
    if (day.completed <= 0) return acc
    const weekdayIndex = parseApiDate(day.date).getDay()
    const existing = acc.get(weekdayIndex)

    if (existing) {
      existing.completed += day.completed
      existing.occurrences += 1
      existing.lastDate = day.date
    } else {
      acc.set(weekdayIndex, {
        weekday: formatWeekDay(day.date),
        completed: day.completed,
        occurrences: 1,
        lastDate: day.date,
      })
    }

    return acc
  }, new Map())

  const totalCompleted = sortedDaily.reduce((total, item) => total + item.completed, 0)
  const busiestDayRaw = [...weekdayStats.values()].reduce((current, candidate) => {
    if (!current) return candidate
    if (candidate.completed !== current.completed) {
      return candidate.completed > current.completed ? candidate : current
    }
    if (candidate.occurrences !== current.occurrences) {
      return candidate.occurrences > current.occurrences ? candidate : current
    }
    return candidate.lastDate > current.lastDate ? candidate : current
  }, null)

  const busiestDay = busiestDayRaw
    ? {
        ...busiestDayRaw,
        sharePercent: totalCompleted > 0 ? Math.round((busiestDayRaw.completed / totalCompleted) * 100) : 0,
      }
    : null

  return {
    adminName: response?.adminName || "",
    startDate: response?.startDate || period.startDate,
    endDate: response?.endDate || period.endDate,
    periodDays: sortedDaily.length,
    daily: sortedDaily,
    completedRevenue,
    cancellationRate,
    cancelledTotal,
    busiestDay,
  }
}

export function AdminDashboard() {
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const isAdmin = Boolean(userId && session?.userType === "ADMIN")
  const [period, setPeriod] = useState(getInitialPeriod)
  const [dashboardState, setDashboardState] = useState({ key: "", data: null, error: "" })
  const [showCreated, setShowCreated] = useState(true)
  const [showCompleted, setShowCompleted] = useState(true)
  const [showTable, setShowTable] = useState(false)
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const requestKey = `${userId ?? ""}:${period.startDate}:${period.endDate}`
  const current = dashboardState.key === requestKey
  const isLoading = Boolean(isAdmin && !current)
  const dashboard = current ? dashboardState.data : null
  const errorMessage = current ? dashboardState.error : ""

  useEffect(() => {
    const restoreSession = () => setSession(getSessionUser())
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)
    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  useEffect(() => {
    if (!isAdmin) return undefined
    const controller = new AbortController()

    getAdminDashboard({
      signal: controller.signal,
      params: {
        startDate: period.startDate,
        endDate: period.endDate,
      },
    })
      .then((response) => {
        if (!controller.signal.aborted) {
          setDashboardState({ key: requestKey, data: normalizeDashboardResponse(response, period), error: "" })
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setDashboardState({
            key: requestKey,
            data: null,
            error: getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed),
          })
        }
      })

    return () => controller.abort()
  }, [isAdmin, period, requestKey])

  const visibleDays = 15

  const chartDaily = useMemo(
    () => dashboard?.daily?.slice(-visibleDays) ?? [],
    [dashboard, visibleDays],
  )

  const createdTotal = useMemo(
    () => chartDaily.reduce((total, item) => total + item.created, 0),
    [chartDaily],
  )

  const completedTotal = useMemo(
    () => chartDaily.reduce((total, item) => total + item.completed, 0),
    [chartDaily],
  )

  const completedTotalPeriod = useMemo(
    () => dashboard?.daily?.reduce((total, item) => total + item.completed, 0) ?? 0,
    [dashboard],
  )

  useEffect(() => {
    if (!chartRef.current || chartDaily.length === 0) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
        chartInstanceRef.current = null
      }
      return
    }

    const style = getComputedStyle(document.documentElement)
    const createdColor = style.getPropertyValue("--chart-created").trim() || "#7d0bb6"
    const completedColor = style.getPropertyValue("--chart-completed").trim() || "#bb920a"
    const labels = chartDaily.map((item) => formatShortDate(item.date))

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy()
    }

    chartInstanceRef.current = new Chart(chartRef.current, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            type: "bar",
            label: "Criados",
            data: chartDaily.map((item) => item.created),
            borderColor: createdColor,
            backgroundColor: createdColor,
            borderWidth: 0,
            borderRadius: { topLeft: 4, topRight: 4 },
            barPercentage: 0.56,
            categoryPercentage: 0.8,
            hidden: !showCreated,
            order: 1,
          },
          {
            type: "bar",
            label: "Concluídos",
            data: chartDaily.map((item) => item.completed),
            borderColor: completedColor,
            backgroundColor: completedColor,
            borderWidth: 0,
            borderRadius: { topLeft: 4, topRight: 4 },
            barPercentage: 0.56,
            categoryPercentage: 0.8,
            hidden: !showCompleted,
            order: 2,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: "index",
            intersect: false,
          },
        },
        interaction: {
          mode: "nearest",
          axis: "x",
          intersect: false,
        },
        scales: {
            x: {
              grid: { display: false, drawBorder: false },
            },
            y: {
              beginAtZero: true,
              suggestedMax: 6,
              ticks: { precision: 0, stepSize: 1 },
              grid: { drawBorder: false },
            },
        },
      },
    })

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
        chartInstanceRef.current = null
      }
    }
  }, [chartDaily, showCompleted, showCreated])

  const shiftPeriod = (days) => {
    const start = parseApiDate(period.startDate)
    const end = parseApiDate(period.endDate)
    start.setDate(start.getDate() + days)
    end.setDate(end.getDate() + days)

    setPeriod({
      startDate: formatDateToApi(start),
      endDate: formatDateToApi(end),
    })
  }

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>SEU NEGÓCIO, EM PERSPECTIVA</p>
            <h1>Dashboard administrativo</h1>
            {!isLoading && !errorMessage && dashboard && (
              <p className={styles.greeting}>{dashboard.adminName ? `Olá, ${dashboard.adminName.split(" ")[0]}. ` : ""}Um olhar sobre os seus últimos 15 dias.</p>
            )}
          </div>
          {!isLoading && !errorMessage && dashboard && (
            <section className={styles.periodPanel} aria-label="Visão geral do período">
              <div className={styles.periodContext}>
                <h2>Visão geral</h2>
                <p>Os indicadores acompanham o período selecionado.</p>
              </div>
              <div className={styles.periodControls}>
                <button type="button" aria-label="Período anterior" onClick={() => shiftPeriod(-15)}>‹</button>
                <span className={styles.periodRange} aria-live="polite">
                  <b>{`${formatShortDate(dashboard.startDate)} — ${formatShortDate(dashboard.endDate)}`}</b>
                  <small>{`${dashboard.endDate.slice(0, 4)} · ${dashboard.periodDays} dias`}</small>
                </span>
                <button type="button" aria-label="Próximo período" onClick={() => shiftPeriod(15)}>›</button>
              </div>
            </section>
          )}
        </header>
        {!isAdmin && (
          <section className={styles.support} aria-label="Acesso ao dashboard">
            <div className={styles.supportText}>
              <h2>Dashboard exclusivo para administradores</h2>
              <p role="alert">Entre com uma conta administrativa para acompanhar os indicadores do estúdio.</p>
            </div>
            <ButtonAction href="/entrar" className={styles.agendaButton}>Entrar na minha conta</ButtonAction>
          </section>
        )}
        {isAdmin && isLoading && <DashboardSkeleton />}
        {isAdmin && !isLoading && errorMessage && <p className={styles.statusError} role="alert">{errorMessage}</p>}
        {isAdmin && !isLoading && !errorMessage && dashboard && (
          <>
            <section className={styles.analyticsGrid} aria-label="Painel analítico">
              <section className={styles.kpis} aria-label="Indicadores do dashboard">
                <article className={`${styles.card} ${styles.revenueCard}`}>
                  <span className={styles.cardLabel}>Estimativa de ganhos</span>
                  <strong>{formatMoney(dashboard.completedRevenue)}</strong>
                  <small>{`${completedTotalPeriod} atendimentos concluídos`}</small>
                </article>

                <article className={`${styles.card} ${styles.cancelledCard}`}>
                  <span className={styles.cardLabel}>Agendamentos cancelados</span>
                  <strong>{String(dashboard.cancelledTotal).padStart(2, "0")}</strong>
                  <small>{`${dashboard.cancellationRate.toFixed(2)}% de taxa no período`}</small>
                </article>

                <article className={`${styles.card} ${styles.busiestCard}`}>
                  <span className={styles.cardLabel}>Dia de maior movimento</span>
                  <strong>{dashboard.busiestDay ? dashboard.busiestDay.weekday : "—"}</strong>
                  <small>
                    {dashboard.busiestDay
                      ? `${dashboard.busiestDay.sharePercent}% dos atendimentos concluídos no período`
                      : "Sem dados suficientes"}
                  </small>
                </article>
              </section>

              <section className={styles.chartPanel} aria-label="Evolução de agendamentos">
                <div className={styles.chartHeader}>
                  <div>
                    <p className={styles.eyebrow}>ACOMPANHE SUA EVOLUÇÃO</p>
                    <h2>Agendamentos criados e concluídos</h2>
                    <p className={styles.chartDescription}>
                      {`Criados e concluídos nos últimos ${visibleDays} dias do período ·`}
                      {` ${chartDaily[0] ? formatShortDate(chartDaily[0].date) : "--/--"} — ${chartDaily.at(-1) ? formatShortDate(chartDaily.at(-1).date) : "--/--"}`}
                    </p>
                  </div>
                </div>

                <div className={styles.seriesToggles} role="group" aria-label="Totais e séries do gráfico">
                  <button
                    className={styles.seriesToggle}
                    type="button"
                    aria-pressed={showCreated}
                    onClick={() => setShowCreated((current) => !current)}
                  >
                    <strong className={`${styles.seriesTotal} ${styles.createdTotal}`}>{createdTotal}</strong>
                    <span className={styles.seriesLabel}>
                      <i className={styles.createdDot} />
                      <span>Criados</span>
                      {showCreated && <b aria-hidden="true">✓</b>}
                    </span>
                  </button>
                  <button
                    className={styles.seriesToggle}
                    type="button"
                    aria-pressed={showCompleted}
                    onClick={() => setShowCompleted((current) => !current)}
                  >
                    <strong className={`${styles.seriesTotal} ${styles.completedTotal}`}>{completedTotal}</strong>
                    <span className={styles.seriesLabel}>
                      <i className={styles.completedDot} />
                      <span>Concluídos</span>
                      {showCompleted && <b aria-hidden="true">✓</b>}
                    </span>
                  </button>
                </div>

                <div className={styles.chartSurface}>
                  <div className={styles.chartCanvas}>
                    {chartDaily.length > 0 ? (
                      <canvas ref={chartRef} aria-label="Gráfico de agendamentos criados e concluídos" role="img" />
                    ) : (
                      <p role="status">Nenhum dado diário disponível para este período.</p>
                    )}
                  </div>
                </div>

                {chartDaily.length > 0 && <p className={styles.chartHint}>Passe o mouse ou toque no gráfico para ver os detalhes.</p>}

                <button className={styles.tableToggle} type="button" aria-expanded={showTable} onClick={() => setShowTable((current) => !current)}>
                  {showTable ? "Ocultar tabela" : "Ver dados em tabela"} <span aria-hidden="true">{showTable ? "▲" : "▼"}</span>
                </button>

                {showTable && (
                  <div className={styles.tableWrap}>
                    <p>{`Agendamentos · ${chartDaily[0] ? formatShortDate(chartDaily[0].date) : "--/--"} — ${chartDaily.at(-1) ? formatShortDate(chartDaily.at(-1).date) : "--/--"}`}</p>
                    <table>
                      <thead>
                        <tr>
                          <th>Data</th>
                          <th>Criados</th>
                          <th>Concluídos</th>
                        </tr>
                      </thead>
                      <tbody>
                        {chartDaily.map((item) => (
                          <tr key={item.date}>
                            <td>{formatShortDate(item.date)}</td>
                            <td>{item.created}</td>
                            <td>{item.completed}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </section>

            <section className={styles.support}>
              <div className={styles.supportText}>
                <h2>Mais organização. Mais tempo para criar.</h2>
                <p>Acompanhe os indicadores e planeje seus próximos dias de atendimento.</p>
              </div>
              <ButtonAction href="/admin/agenda" className={styles.agendaButton}>Abrir minha agenda</ButtonAction>
            </section>

            <p className={styles.notice}>
              Criados e concluídos são contagens independentes por dia.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
