import { useEffect, useMemo, useState } from "react"
import { getServices } from "../../entities/service/api/serviceApi"
import { ServiceCard } from "../../entities/service/ui/ServiceCard"
import { clearSessionUser, getSessionUser } from "../../shared/auth/session"
import { createUserError, getUserErrorMessage, USER_ERROR_MESSAGES } from "../../shared/errors/userMessages"
import { scrollToElementSmoothly, scrollToHashTarget } from "../../shared/lib/smoothScroll"
import { ArrowUpRightIcon } from "../../shared/ui/icons/Icons"
import { ButtonAction } from "../../shared/ui/button-action/ButtonAction"
import { Carousel } from "../../shared/ui/carousel/Carousel"
import { redirectWithToast } from "../../shared/ui/toast/toast"
import { MarketingFooter } from "../../widgets/marketing-footer/MarketingFooter"
import { MarketingHeader } from "../../widgets/marketing-header/MarketingHeader"
import { adminNavigationLinks, clientNavigationLinks } from "../../widgets/marketing-header/navigation"
import styles from "./Home.module.css"

const heroImage =
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85"

const introImage = "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85"

const faqItems = [
  {
    question: "Como escolho o serviço certo?",
    answer: "Explore as fotos, compare as descrições e os detalhes de cada serviço para encontrar o que combina com você.",
  },
  {
    question: "Posso ver os valores antes de entrar?",
    answer: "Sim. Os serviços e valores disponíveis aparecem no catálogo. Alguns serviços podem ter opções e preços diferentes.",
  },
  {
    question: "Preciso de uma conta para continuar?",
    answer: "Você pode conhecer o catálogo sem entrar. Para confirmar um agendamento, entre na sua conta.",
  },
]

function FlowerDecoration({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="currentColor">
        {Array.from({ length: 8 }, (_, index) => (
          <ellipse
            cx="50"
            cy="23"
            key={index}
            rx="9"
            ry="22"
            transform={`rotate(${index * 45} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="8" />
      </g>
    </svg>
  )
}

export function Home() {
  const [sessionUser, setSessionUser] = useState(getSessionUser)
  const [services, setServices] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    const restoreSession = () => setSessionUser(getSessionUser())
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)
    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  useEffect(() => {
    const targetId = window.location.hash.slice(1)
    if (!targetId) return

    const frameId = window.requestAnimationFrame(() => {
      const targetElement = document.getElementById(targetId)
      if (targetElement) {
        scrollToElementSmoothly(targetElement)
      }
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [])

  useEffect(() => {
    let isMounted = true

    getServices()
      .then((response) => {
        if (!Array.isArray(response)) {
          throw createUserError(USER_ERROR_MESSAGES.loadFailed)
        }

        if (isMounted) {
          setServices(response.filter((service) => service.active !== false))
        }
      })
      .catch((error) => {
        if (isMounted) {
          setErrorMessage(getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed))
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const galleryImages = useMemo(() => {
    const servicesWithImages = services
      .map((service) => ({
        src: service.photoUrl,
        alt: service.serviceName || "Inspiração de unhas",
      }))
      .filter((image) => image.src)

    return servicesWithImages.slice(0, 3)
  }, [services])

  const isAdmin = sessionUser?.userType === "ADMIN"
  const accountHref = isAdmin ? "/admin/perfil" : sessionUser ? "/perfil" : "/entrar"
  const accountLabel = isAdmin ? "Minha conta" : sessionUser ? "Meu perfil" : "Entrar"
  const navigationLinks = isAdmin ? adminNavigationLinks : sessionUser ? clientNavigationLinks : undefined
  const footerNavigation = isAdmin
    ? [
        { title: "Gestão", links: adminNavigationLinks },
        { title: "Sua conta", links: [{ label: "Meu perfil", href: "/admin/perfil" }] },
      ]
    : sessionUser
      ? [
          { title: "Explore", links: [
            { label: "Serviços", href: "/servicos" },
            { label: "Minha agenda", href: "/agenda" },
            { label: "Agendar horário", href: "/agendamento" },
          ] },
          { title: "Sua conta", links: [{ label: "Meu perfil", href: "/perfil" }] },
        ]
      : undefined
  const logout = () => {
    clearSessionUser()
    redirectWithToast("/entrar", "Você saiu da conta.")
  }

  return (
    <div className={styles.page}>
      <MarketingHeader
        brandHref={isAdmin ? "/admin" : "/"}
        navigationLinks={navigationLinks}
        loginHref={accountHref}
        loginLabel={accountLabel}
        actionHref={isAdmin ? "/admin/meus-servicos/adicionar" : "/cadastro"}
        actionLabel={isAdmin ? "Novo serviço" : "Criar conta"}
        onLogout={sessionUser ? logout : undefined}
        showMobileAccount={Boolean(sessionUser)}
      />

      <main>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>NAIL ART &amp; AUTOEXPRESSÃO</p>
            <h1 id="home-title" className={styles.heroTitle}>
              Pequenos
              <br />
              detalhes.
              <em>Uma beleza</em>
              <span>inteiramente sua.</span>
            </h1>
            <p className={styles.heroDescription}>
              Inspire-se, escolha seu serviço e encontre um horário para você.
            </p>
            <div className={styles.heroActions}>
              <ButtonAction className={styles.heroButton} href="/servicos">
                Explorar serviços
              </ButtonAction>
              <a
                className={styles.textLink}
                href="#inspiration"
                onClick={(event) => {
                  if (scrollToHashTarget("#inspiration")) {
                    event.preventDefault()
                  }
                }}
              >
                Conheça nosso universo <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className={styles.heroStatement}>
              Cuidado que se vê. Beleza que se sente.
            </p>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.heroImageFrame}>
              <img
                src={heroImage}
                alt="Retrato de uma mulher em um momento de cuidado e beleza"
                fetchPriority="high"
              />
            </div>
            <a className={styles.heroBadge} href="/entrar">
              <ArrowUpRightIcon />
              <span>Seu próximo<br />momento</span>
            </a>
            <p className={styles.heroCaption}>A beleza de ser você</p>
          </div>
        </section>

        <section className={styles.intro} aria-labelledby="intro-title">
          <div className={styles.introContent}>
            <img
              className={styles.introImage}
              src={introImage}
              alt="Mãos com manicure em tons suaves"
              loading="lazy"
            />
            <div className={styles.introCopy}>
              <p className={styles.eyebrow}>MAIS QUE UNHAS</p>
              <h2 id="intro-title">Um jeito de <em>se expressar.</em></h2>
              <p>
                Um espaço para conhecer os serviços, ver trabalhos realizados
                e agendar com mais praticidade.
              </p>
            </div>
            <div className={styles.introList}>
              <p className={styles.eyebrow}>Beleza com intenção, personalidade em cada escolha.</p>
              <ul>
                <li><strong>Nail Art</strong><span>Cor e personalidade</span></li>
                <li><strong>Manicure</strong><span>Cuidado essencial</span></li>
                <li><strong>Alongamento</strong><span>Comprimento e delicadeza</span></li>
              </ul>
            </div>
          </div>
        </section>

        <section id="services" className={styles.services} aria-labelledby="services-title">
          <FlowerDecoration className={styles.serviceFlower} />
          <div className={styles.servicesPanel}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="services-title">Seu estilo.<br /><em>sua próxima escolha.</em></h2>
              </div>
              <div className={styles.servicesIntro}>
                <p>Da delicadeza do clássico à liberdade de criar. Escolha um serviço e descubra os detalhes.</p>
                <ButtonAction className={styles.servicesButton} href="/servicos">
                  Ver todos os serviços
                </ButtonAction>
              </div>
            </div>

            {isLoading && <p className={styles.status} role="status">Carregando serviços...</p>}
            {!isLoading && errorMessage && (
              <p className={styles.statusError} role="alert">
                {errorMessage}
              </p>
            )}
            {!isLoading && !errorMessage && services.length === 0 && (
              <p className={styles.status} role="status">Nenhum serviço disponível no momento.</p>
            )}
            {!isLoading && !errorMessage && services.length > 0 && (
              <Carousel className={styles.servicesCarousel} label="Serviços em destaque">
                {services.slice(0, 5).map((service) => (
                  <ServiceCard
                    key={service.idNailService}
                    name={service.serviceName || "Serviço de beleza"}
                    description={service.serviceDescription || "Conheça os detalhes deste serviço."}
                    image={service.photoUrl}
                    imageAlt={service.serviceName || "Inspiração de unhas"}
                    options={service.options}
                    priceFallback="Consulte detalhes"
                    headingAs="h3"
                    href={`/servicos/${service.idNailService}`}
                  />
                ))}
              </Carousel>
            )}
          </div>
        </section>

        <section id="inspiration" className={styles.inspiration} aria-labelledby="inspiration-title">
          <div className={styles.inspirationHeading}>
            <div>
              <h2 id="inspiration-title">Salve suas <em>inspirações.</em></h2>
            </div>
            <div className={styles.inspirationCta}>
              <p>Texturas, cores e possibilidades. Uma seleção para descobrir o que é a sua cara.</p>
              <ButtonAction className={styles.inspirationButton} href="/entrar">
                Encontre seu estilo
              </ButtonAction>
            </div>
          </div>
          {isLoading && <p className={styles.status} role="status">Carregando inspirações...</p>}
          {!isLoading && errorMessage && <p className={styles.statusError} role="alert">Não foi possível carregar as inspirações.</p>}
          {!isLoading && !errorMessage && galleryImages.length === 0 && <p className={styles.status}>Nenhuma foto de serviço disponível no momento.</p>}
          <div className={styles.gallery}>
            {galleryImages.map((image, index) => (
              <figure
                className={`${styles.galleryItem} ${styles[`galleryItem${index + 1}`]}`}
                key={`${image.src}-${index}`}
              >
                <img src={image.src} alt={image.alt} loading="lazy" />
                <figcaption>{`0${index + 1} / ${image.alt}`}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="how-it-works" className={styles.howItWorks} aria-label="Como funciona">
          <ol className={styles.steps}>
            <li>
              <span>01</span>
              <div><h3>Encontre sua inspiração</h3><p>Explore os trabalhos e descubra o que combina com você.</p></div>
            </li>
            <li>
              <span>02</span>
              <div><h3>Escolha seu serviço</h3><p>Veja as opções, os detalhes e os valores.</p></div>
            </li>
            <li>
              <span>03</span>
              <div><h3>Reserve um tempo para você</h3><p>Escolha uma data e um horário disponível para seu atendimento.</p></div>
            </li>
          </ol>
        </section>

        <section id="faq" className={styles.faq} aria-labelledby="faq-title">
          <div className={styles.faqIntro}>
            <h2 id="faq-title">Vamos tirar<br /><em>suas dúvidas?</em></h2>
            <p>Mais clareza para fazer a sua próxima escolha.</p>
          </div>
          <div className={styles.faqList}>
            {faqItems.map((item, index) => (
              <details className={styles.faqItem} key={item.question} open={index === 0}>
                <summary>
                  {item.question}
                  <span aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

      </main>

      <MarketingFooter
        brandHref={isAdmin ? "/admin" : "/"}
        navigationGroups={footerNavigation}
      />
    </div>
  )
}
