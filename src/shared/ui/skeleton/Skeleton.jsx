import styles from "./Skeleton.module.css"

export function Skeleton({ width = "100%", height = "16px", radius, className = "" }) {
  return (
    <span
      className={`${styles.block} ${className}`.trim()}
      style={{ width, height, ...(radius ? { borderRadius: radius } : {}) }}
      aria-hidden="true"
    />
  )
}

export function ServiceCardsSkeleton({ count = 4, label = "Carregando serviços..." }) {
  return (
    <div className={styles.cardsGrid} role="status" aria-busy="true">
      <span className={styles.srOnly}>{label}</span>
      {Array.from({ length: count }, (_, index) => (
        <div className={styles.card} key={index} aria-hidden="true">
          <Skeleton className={styles.cardImage} height="auto" />
          <div className={styles.cardBody}>
            <Skeleton width="72%" height="22px" />
            <Skeleton width="100%" height="14px" />
            <Skeleton width="84%" height="14px" />
            <Skeleton width="38%" height="24px" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DashboardSkeleton({ label = "Carregando dashboard..." }) {
  return (
    <div className={styles.dashboardGrid} role="status" aria-busy="true">
      <span className={styles.srOnly}>{label}</span>
      <div className={styles.dashboardKpis} aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div className={styles.kpiCard} key={index}>
            <Skeleton width="58%" height="14px" />
            <Skeleton width="66%" height="36px" />
            <Skeleton width="48%" height="12px" />
          </div>
        ))}
      </div>
      <div className={styles.chartCard} aria-hidden="true">
        <Skeleton width="32%" height="12px" />
        <Skeleton width="54%" height="24px" />
        <Skeleton width="100%" height="260px" radius="12px" />
      </div>
    </div>
  )
}

export function FinanceSkeleton({ label = "Carregando receitas..." }) {
  return (
    <div className={styles.financeWrap} role="status" aria-busy="true">
      <span className={styles.srOnly}>{label}</span>
      <div className={styles.financeMetrics} aria-hidden="true">
        {Array.from({ length: 2 }, (_, index) => (
          <div className={styles.kpiCard} key={index}>
            <Skeleton width="46%" height="14px" />
            <Skeleton width="52%" height="36px" />
            <Skeleton width="62%" height="12px" />
          </div>
        ))}
      </div>
      <TableSkeleton rows={4} label="" />
    </div>
  )
}

export function ProfileAccountSkeleton({ label = "Carregando perfil..." }) {
  return (
    <div className={styles.financeWrap} role="status" aria-busy="true">
      <span className={styles.srOnly}>{label}</span>
      <div className={styles.accountCard} aria-hidden="true">
        <div className={styles.accountIdentity}>
          <Skeleton width="64px" height="64px" radius="50%" />
          <div className={styles.accountLines}>
            <Skeleton width="65%" height="24px" />
            <Skeleton width="85%" height="14px" />
            <Skeleton width="75%" height="14px" />
          </div>
        </div>
        <Skeleton width="180px" height="46px" radius="999px" />
      </div>
      <TableSkeleton rows={3} label="" />
    </div>
  )
}

export function TableSkeleton({ rows = 4, label = "Carregando agendamentos..." }) {
  return (
    <div className={styles.tableWrap} role={label ? "status" : undefined} aria-busy={label ? "true" : undefined}>
      {label && <span className={styles.srOnly}>{label}</span>}
      <Skeleton width="220px" height="24px" />
      <div className={styles.tablePanel} aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <div className={styles.tableRow} key={index}>
            <Skeleton width="75%" height="16px" />
            <Skeleton width="85%" height="16px" />
            <Skeleton width="60%" height="16px" />
            <Skeleton width="90px" height="28px" radius="999px" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ServiceDetailSkeleton({ label = "Carregando serviço..." }) {
  return (
    <div className={styles.detailGrid} role="status" aria-busy="true">
      <span className={styles.srOnly}>{label}</span>
      <Skeleton className={styles.detailImage} height="auto" />
      <div className={styles.detailBody} aria-hidden="true">
        <Skeleton width="34%" height="12px" />
        <Skeleton width="78%" height="38px" />
        <Skeleton width="100%" height="16px" />
        <Skeleton width="90%" height="16px" />
        <Skeleton width="84px" height="32px" radius="999px" />
        <Skeleton width="100%" height="150px" radius="16px" />
      </div>
    </div>
  )
}
