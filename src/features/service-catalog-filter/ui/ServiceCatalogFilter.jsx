import { useId } from "react"
import { SearchIcon } from "../../../shared/ui/icons/Icons"
import styles from "./ServiceCatalogFilter.module.css"

export function ServiceCatalogFilter({
  categories = [],
  selectedCategory,
  onCategoryChange,
  searchTerm,
  onSearchChange,
}) {
  const searchId = useId()
  const showCategories = categories.length > 1

  return (
    <div className={`${styles.filters} ${showCategories ? styles.withCategories : ""}`}>
      {showCategories && (
        <div
          className={styles.categories}
          role="group"
          aria-label="Filtrar serviços"
        >
          {categories.map((category) => (
            <button
              className={`${styles.categoryButton} ${
                selectedCategory === category ? styles.selected : ""
              }`}
              type="button"
              aria-pressed={selectedCategory === category}
              key={category}
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <div className={styles.search}>
        <label className={styles.visuallyHidden} htmlFor={searchId}>
          Buscar um serviço
        </label>
        <div className={styles.searchBox}>
          <SearchIcon className={styles.searchIcon} />
          <input
            id={searchId}
            className={styles.searchControl}
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar serviço..."
          />
          {searchTerm && (
            <button
              className={styles.clearButton}
              type="button"
              aria-label="Limpar busca"
              onClick={() => onSearchChange("")}
            >
              <span aria-hidden="true">×</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
