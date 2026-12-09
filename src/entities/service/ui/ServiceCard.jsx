import styles from "./ServiceCard.module.css"

export function ServiceCard({
  category,
  description,
  image,
  imageAlt = "",
  isAdmin = false,
  name,
  price,
  priceFallback,
  options,
  href,
  headingAs: Heading = "h2",
  actionLabel = isAdmin ? "Editar serviço" : "Ver detalhes",
}) {
  const prices = (options ?? []).map((option) => option.price).filter(Number.isFinite)
  const displayPrice = typeof price === "number" ? price : prices.length ? Math.min(...prices) : price
  const formattedPrice = typeof displayPrice === "number"
    ? new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(displayPrice)
    : displayPrice ?? priceFallback

  return (
    <a className={styles.card} href={href} aria-label={`${name}: ${actionLabel.toLocaleLowerCase("pt-BR")}`}>
      <div className={styles.imageWrapper}>
        {image ? (
          <img className={styles.image} src={image} alt={imageAlt} loading="lazy" />
        ) : (
          <div className={styles.imagePlaceholder} aria-hidden="true" />
        )}
        {category && <span className={styles.category}>{category}</span>}
      </div>
      <div className={styles.content}>
        <Heading className={styles.name}>{name}</Heading>
        {description && <p className={styles.description}>{description}</p>}
        {formattedPrice != null && <strong className={styles.price}>{formattedPrice}</strong>}
        <div className={styles.footer}>
          <span className={styles.action}>
            {actionLabel} <span aria-hidden="true">↗</span>
          </span>
        </div>
      </div>
    </a>
  )
}
