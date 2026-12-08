import styles from "./ServiceCatalogFilter.module.css"
import { Input } from "../../../shared/ui/text-input/Input"

export function ServiceCatalogFilter({
  categories,
  selectedCategory,
  onCategoryChange,
  searchTerm,
  onSearchChange,
}) {
  return (
    <div className={styles.filters}>
      <div
        className={styles.categories}
        role="group"
        aria-label="Filtrar serviços por categoria"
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

      <div className={styles.search}>
        <Input
          label="Buscar um serviço"
          labelClassName={styles.searchLabel}
          wrapperClassName={styles.searchField}
          className={styles.searchControl}
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Digite o nome do serviço"
        />
      </div>
    </div>
  )
}
