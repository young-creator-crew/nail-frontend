import { useEffect, useRef, useState } from "react"
import { loadClientProfile, resolveProfileUserId, saveClientProfile } from "../../features/profile/model/client-profile"
import { formatPhoneMask } from "../../features/profile/model/phone-number"
import { AppointmentSection } from "../../features/profile/ui/AppointmentSection"
import { ProfileDialogs } from "../../features/profile/ui/ProfileDialogs"
import { clearSessionUser, getSessionUser } from "../../shared/auth/session"
import { getUserErrorMessage, USER_ERROR_MESSAGES } from "../../shared/errors/userMessages"
import { deactivateProfile } from "../../shared/api/services/profileApi"
import { redirectWithToast, toast } from "../../shared/ui/toast/toast"
import { ButtonAction } from "../../shared/ui/button-action/ButtonAction"
import { UserIcon } from "../../shared/ui/icons/Icons"
import { ProfileAccountSkeleton } from "../../shared/ui/skeleton/Skeleton"
import { MarketingHeader } from "../../widgets/marketing-header/MarketingHeader"
import { MarketingFooter } from "../../widgets/marketing-footer/MarketingFooter"
import { adminNavigationLinks, clientNavigationLinks, publicNavigationLinks } from "../../widgets/marketing-header/navigation"
import styles from "./ClientProfile.module.css"

const footerNavigation = [
  { title: "Explore", links: [{ label: "Serviços", href: "/servicos" }, { label: "Minha agenda", href: "/agenda" }, { label: "Agendar horário", href: "/agendamento" }] },
  { title: "Sua conta", links: [{ label: "Meu perfil", href: "/perfil" }] },
]

const adminFooterNavigation = [
  { title: "Gestão", links: adminNavigationLinks },
  { title: "Sua conta", links: [{ label: "Meu perfil", href: "/admin/perfil" }] },
]

export function ClientProfile({ isAdmin = false }) {
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const canAccessProfile = Boolean(userId && (!isAdmin || session?.userType === "ADMIN"))
  const [profileState, setProfileState] = useState({ userId: null, reload: -1, data: null, error: "" })
  const [reload, setReload] = useState(0)
  const currentProfile = profileState.userId === userId && profileState.reload === reload
  const profile = currentProfile ? profileState.data : null
  const loadError = currentProfile ? profileState.error : ""
  const loading = Boolean(canAccessProfile && !profile && !loadError)
  const [overlay, setOverlay] = useState(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")
  const returnFocusRef = useRef(null)
  const sessionIdRef = useRef(userId)

  useEffect(() => {
    const restoreSession = () => {
      const nextSession = getSessionUser()
      const nextId = resolveProfileUserId(nextSession)
      if (nextId !== sessionIdRef.current) {
        setOverlay(null)
        setProfileState({ userId: null, reload: -1, data: null, error: "" })
        setFeedback("")
        sessionIdRef.current = nextId
      }
      setSession(nextSession)
    }
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)
    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    if (!canAccessProfile) return () => controller.abort()

    loadClientProfile(userId, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return
        setProfileState({ userId, reload, data: response, error: "" })
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setProfileState({
            userId,
            reload,
            data: null,
            error: getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed),
          })
        }
      })
    return () => controller.abort()
  }, [userId, reload, canAccessProfile])

  const openOverlay = (type, trigger) => {
    if (trigger) returnFocusRef.current = trigger
    setFeedback("")
    setOverlay({ type })
  }

  const closeOverlay = () => {
    if (!saving) setOverlay(null)
  }

  const saveProfile = async (draft) => {
    setSaving(true)
    try {
      const result = await saveClientProfile(userId, draft)
      setProfileState({ userId, reload, data: result, error: "" })
      setOverlay(null)
      setFeedback("Dados atualizados.")
      toast.success("Dados do perfil atualizados.")
    } finally {
      setSaving(false)
    }
  }

  const deactivateAccount = async () => {
    setSaving(true)
    try {
      await deactivateProfile()
      clearSessionUser()
      redirectWithToast("/entrar", "Conta desativada com sucesso.")
    } finally {
      setSaving(false)
    }
  }

  const logout = () => {
    clearSessionUser()
    redirectWithToast("/entrar", "Você saiu da conta.")
  }

  return (
    <div className={styles.page}>
      <MarketingHeader
        brandHref={isAdmin ? "/admin" : "/"}
        navigationLinks={isAdmin ? adminNavigationLinks : session ? clientNavigationLinks : publicNavigationLinks}
        loginHref={isAdmin ? "/admin/perfil" : "/perfil"}
        loginLabel="Meu perfil"
        onLogout={session ? logout : undefined}
        logoutDisabled={saving}
        actionHref="/entrar"
        actionLabel="Entrar"
        showMobileAccount
      />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{isAdmin ? "ESPAÇO DA PROFISSIONAL" : "SEU ESPAÇO DE CUIDADO"}</p>
          <h1>Meu perfil</h1>
          <p className={styles.description}>{isAdmin
            ? "Gerencie seu perfil e acompanhe os próximos agendamentos de todos os clientes."
            : "Gerencie seu perfil e acompanhe seus próximos agendamentos."}</p>
        </header>

        {!userId ? (
          <section className={styles.state} aria-label="Acesso ao perfil">
            <h2>Entre para acessar seu perfil</h2>
            <p>Não foi possível identificar uma sessão ativa. Entre na sua conta para continuar.</p>
            <ButtonAction className={styles.primary} href="/entrar">Entrar na minha conta</ButtonAction>
          </section>
        ) : !canAccessProfile ? (
          <section className={styles.state} aria-label="Acesso restrito">
            <h2>Perfil exclusivo para administradores</h2>
            <p role="alert">Entre com uma conta administrativa para consultar os agendamentos dos clientes.</p>
            <ButtonAction className={styles.primary} href="/perfil">Ir para meu perfil</ButtonAction>
          </section>
        ) : loading ? (
          <ProfileAccountSkeleton />
        ) : loadError ? (
          <section className={styles.state} aria-label="Falha ao carregar perfil">
            <p className={styles.error} role="alert">{loadError}</p>
            <ButtonAction className={styles.primary} onClick={() => setReload((value) => value + 1)}>Tentar novamente</ButtonAction>
          </section>
        ) : profile && (
          <>
            <section className={styles.account} aria-labelledby="client-account-name">
              <div className={styles.accountDetails}>
                <p className={styles.eyebrow}>MINHA CONTA</p>
                <div className={styles.identity}>
                  <div className={styles.avatar}><UserIcon /></div>
                  <div className={styles.contacts}>
                    <h2 id="client-account-name">{profile.name || "Nome não informado"}</h2>
                    <dl>
                      <div><dt>Telefone:</dt><dd>{formatPhoneMask(profile.phone) || "Não informado"}</dd></div>
                      <div><dt>E-mail:</dt><dd>{profile.email || "Não informado"}</dd></div>
                    </dl>
                  </div>
                </div>
              </div>
              <ButtonAction
                className={styles.manage}
                onClick={(event) => openOverlay("manage", event.currentTarget)}
              >
                Gerenciar perfil
              </ButtonAction>
            </section>
            {feedback && <p className={styles.feedback} role="status">{feedback}</p>}
            <div className={styles.appointments}>
              <AppointmentSection
                key={`${isAdmin}:${userId}`}
                userId={userId}
                isAdmin={isAdmin}
                agendaHref={isAdmin ? "/admin/agenda" : "/agenda"}
              />
            </div>
          </>
        )}
      </main>
      <MarketingFooter brandHref={isAdmin ? "/admin" : "/"} navigationGroups={isAdmin ? adminFooterNavigation : footerNavigation} notice="Seu momento, do seu jeito." compact />
      {overlay && (
        <ProfileDialogs
          mode={overlay.type}
          profile={profile}
          onClose={closeOverlay}
          onBack={(type) => setOverlay({ type })}
          onSave={saveProfile}
          onDeactivate={deactivateAccount}
          busy={saving}
          returnFocusRef={returnFocusRef}
        />
      )}
    </div>
  )
}
