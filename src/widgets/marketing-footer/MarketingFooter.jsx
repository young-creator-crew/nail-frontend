import styles from "./MarketingFooter.module.css"

const defaultNavigationGroups = [
  {
    title: "Explore",
    links: [
      { label: "Serviços", href: "/servicos" },
      { label: "Inspirações", href: "/#inspiration" },
    ],
  },
  {
    title: "Sua conta",
    links: [
      { label: "Entrar", href: "/entrar" },
      { label: "Cadastre-se", href: "/cadastro" },
    ],
  },
]

function NailPolishStrokes({ compact = false }) {
  return (
    <div
      className={`${styles.decorations} ${compact ? styles.decorationsCompact : ""}`}
      aria-hidden="true"
    >
      <svg
        className={styles.strokeLeft}
        viewBox="0 0 360 150"
        fill="none"
        focusable="false"
      >
        <path
          className={styles.strokeSoft}
          d="M-18 118C44 92 118 76 206 86C244 90 278 102 308 112C316 115 314 128 304 128C236 128 164 118 96 126C52 131 12 142 -14 146C-26 148 -30 123 -18 118Z"
        />
        <path
          className={styles.strokePrimary}
          d="M-12 72C42 46 112 36 184 52C222 60 254 74 282 88C290 92 285 104 276 102C212 90 144 76 78 86C40 92 8 102 -10 104C-22 105 -24 78 -12 72Z"
        />
        <path
          className={styles.strokeHighlight}
          d="M14 68C64 49 124 44 186 58C210 63 232 72 252 80"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className={styles.strokeAccent}
          d="M28 108C76 92 134 90 192 104C216 110 236 120 254 128C260 131 255 140 248 139C194 129 138 118 82 124C58 127 38 132 24 132C15 132 16 112 28 108Z"
        />
        <path
          className={styles.strokeHighlight}
          d="M52 110C96 99 144 100 192 112"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className={styles.strokeRight}
        viewBox="0 0 360 150"
        fill="none"
        focusable="false"
      >
        <path
          className={styles.strokeSoft}
          d="M378 108C316 82 244 72 162 84C126 90 92 102 64 114C56 117 59 130 69 129C136 124 206 114 274 124C314 130 350 140 374 144C386 146 390 113 378 108Z"
        />
        <path
          className={styles.strokeAccent}
          d="M372 62C318 38 248 34 178 52C140 62 110 78 84 92C76 96 82 108 91 106C154 90 220 74 286 82C322 86 352 96 370 98C382 99 384 67 372 62Z"
        />
        <path
          className={styles.strokeHighlight}
          d="M342 60C292 44 234 44 176 58C152 64 130 74 110 84"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className={styles.strokeDecoration}
          d="M332 104C284 90 228 92 172 108C148 115 128 124 112 132C106 135 111 144 118 142C170 130 224 118 280 122C304 124 322 128 336 128C345 128 344 108 332 104Z"
        />
        <path
          className={styles.strokeHighlight}
          d="M308 108C266 99 218 102 172 115"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export function MarketingFooter({
  brandHref = "/",
  tagline = "Cuidado que se vê. Beleza que se sente.",
  navigationGroups = defaultNavigationGroups,
  legalLabel = "Nicole Nails | Agendamentos",
  notice,
  compact = false,
}) {
  if (compact) {
    const flatLinks = []
    const seenHrefs = new Set()
    navigationGroups.forEach(({ links }) => {
      links.forEach((link) => {
        if (!seenHrefs.has(link.href)) {
          seenHrefs.add(link.href)
          flatLinks.push(link)
        }
      })
    })

    return (
      <footer className={`${styles.footer} ${styles.compactFooter}`}>
        <NailPolishStrokes compact />
        <div className={styles.compactContent}>
          <div className={styles.compactMain}>
            <a className={styles.compactLogo} href={brandHref}>nicole nails.</a>
            <nav className={styles.compactNavigation} aria-label="Links do rodapé">
              {flatLinks.map(({ href, label }) => (
                <a href={href} key={href}>{label}</a>
              ))}
            </nav>
          </div>
          <div className={styles.compactLegal}>
            <span>{legalLabel}</span>
            {notice && (
              <>
                <span className={styles.separator} aria-hidden="true">·</span>
                <span>{notice}</span>
              </>
            )}
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className={styles.footer}>
      <NailPolishStrokes />
      <div className={styles.content}>
        <div className={styles.footerMain}>
          <div className={styles.footerBrand}>
            <a className={styles.footerLogo} href={brandHref}>nicole nails.</a>
            <p>{tagline}</p>
          </div>
          <nav className={styles.footerNavigation} aria-label="Links do rodapé">
            {navigationGroups.map(({ links, title }) => (
              <div key={title}>
                <h2>{title}</h2>
                {links.map(({ href, label }) => (
                  <a href={href} key={href}>{label}</a>
                ))}
              </div>
            ))}
          </nav>
        </div>
      </div>
      <div className={styles.footerLegal}>
        <div className={styles.footerLegalContent}>
          <span>{legalLabel}</span>
          {notice && <span>{notice}</span>}
        </div>
      </div>
    </footer>
  )
}
