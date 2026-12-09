import { useState } from "react"
import { loginUser } from "../../../shared/api/services/authApi"
import { setSessionUser } from "../../../shared/auth/session"
import { getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { redirectWithToast, toast } from "../../../shared/ui/toast/toast"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { Input } from "../../../shared/ui/text-input/Input"
import { AuthPageLayout } from "./AuthPageLayout"
import styles from "./AuthForm.module.css"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState("")

  const updateField = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
    setFeedback("")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const email = formData.email.trim()
    const password = formData.password

    if (!email || !password) {
      const message = USER_ERROR_MESSAGES.loginFieldsRequired
      setFeedback(message)
      toast.error(message)
      return
    }
    if (!EMAIL_PATTERN.test(email)) {
      const message = USER_ERROR_MESSAGES.invalidCredentials
      setFeedback(message)
      toast.error(message)
      return
    }

    setIsSubmitting(true)
    setFeedback("")

    try {
      const user = await loginUser({
        email,
        password,
      })
      setSessionUser(user)
      redirectWithToast(user.userType === "ADMIN" ? "/admin/dashboard" : "/perfil", "Login realizado com sucesso.")
    } catch (error) {
      const message = getUserErrorMessage(error, USER_ERROR_MESSAGES.generic)
      setFeedback(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthPageLayout
      formLabel="Acesso à conta"
      imageAlt="Retrato de uma mulher em um momento de beleza e cuidado"
      imageSrc="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85"
      visualEyebrow="BOM TER VOCÊ POR PERTO"
      visualTitle={
        <>
          <span>Beleza que se vê.</span>
          <em>Cuidado que se sente.</em>
        </>
      }
    >
      <section className={styles.formSection} aria-labelledby="login-title">
        <p className={styles.eyebrow}>BOM TER VOCÊ AQUI</p>
        <h1 id="login-title" className={styles.title}>Entre na sua conta</h1>
        <p className={styles.subtitle}>
          Seu próximo momento de cuidado começa aqui.
        </p>
        <p className={styles.careNote}>Seu próximo cuidado</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.fieldGroup}>
            <Input
              autoComplete="email"
              aria-describedby="login-email-help"
              className={styles.input}
              label="E-mail"
              labelClassName={styles.label}
              maxLength={255}
              name="email"
              onChange={updateField}
              placeholder="seu@email.com"
              required
              type="email"
              value={formData.email}
            />
            <p className={styles.helper} id="login-email-help">
              Use o e-mail da sua conta.
            </p>
          </div>
          <div className={styles.fieldGroup}>
            <Input
              autoComplete="current-password"
              aria-describedby="login-password-help"
              className={styles.input}
              endAdornment={
                <button
                  className={styles.passwordToggle}
                  type="button"
                  aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setIsPasswordVisible((current) => !current)}
                >
                  {isPasswordVisible ? "Ocultar" : "Mostrar"}
                </button>
              }
              label="Senha"
              labelClassName={styles.label}
              maxLength={128}
              name="password"
              onChange={updateField}
              placeholder="Digite sua senha"
              required
              type={isPasswordVisible ? "text" : "password"}
              value={formData.password}
            />
            <p className={styles.helper} id="login-password-help">
              Use a senha da sua conta.
            </p>
          </div>

          <ButtonAction className={styles.submit} disabled={isSubmitting} type="submit">
            {isSubmitting ? "Entrando..." : "Entrar"}
          </ButtonAction>

          {feedback ? (
            <p className={styles.feedback} role="status">
              {feedback}
            </p>
          ) : null}
        </form>

        <p className={styles.accountPrompt}>
          Ainda não tem conta?
          <a href="/cadastro">Cadastre-se ↗</a>
        </p>
      </section>
    </AuthPageLayout>
  )
}
