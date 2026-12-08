import { useId } from "react"
import styles from "./Pagination.module.css"

function PageArrow({ reverse = false, double = false }) {
  return (
    <svg className={reverse ? styles.reverse : undefined} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={double ? "m5 7 5 5-5 5m8-10 5 5-5 5" : "m9 6 6 6-6 6"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Pagination({ page, pageSize, totalItems, onPageChange, onPageSizeChange, label }) {
  const sizeId = useId()
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const firstItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1
  const lastItem = Math.min(page * pageSize, totalItems)
  const firstPage = Math.max(1, Math.min(page - 1, totalPages - 2))
  const pages = Array.from({ length: Math.min(3, totalPages) }, (_, index) => firstPage + index)

  return (
    <nav className={styles.pagination} aria-label={label}>
      <div className={styles.details}>
        <span className={styles.summary} role="status">Mostrando {firstItem} a {lastItem} de {totalItems} resultados</span>
        <label className={styles.size} htmlFor={sizeId}>
          Por página
          <select id={sizeId} value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {[5, 10, 25, 100].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="Primeira página" disabled={page === 1} onClick={() => onPageChange(1)}>
          <PageArrow reverse double />
        </button>
        <button type="button" aria-label="Página anterior" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          <PageArrow reverse />
        </button>
        {pages.map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`Página ${number} de ${totalPages}`}
            aria-current={page === number ? "page" : undefined}
            onClick={() => onPageChange(number)}
          >
            {number}
          </button>
        ))}
        <button type="button" aria-label="Próxima página" disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>
          <PageArrow />
        </button>
        <button type="button" aria-label="Última página" disabled={page === totalPages} onClick={() => onPageChange(totalPages)}>
          <PageArrow double />
        </button>
      </div>
    </nav>
  )
}
