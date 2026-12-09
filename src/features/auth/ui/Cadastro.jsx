import { useState } from "react"
import { registerUser } from "../../../shared/api/services/authApi"
import { setSessionUser } from "../../../shared/auth/session"
import { getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { redirectWithToast, toast } from "../../../shared/ui/toast/toast"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { Input } from "../../../shared/ui/text-input/Input"
import { formatPhoneMask, isValidE164Phone, MASKED_PHONE_PATTERN, normalizePhoneInput } from "../../profile/model/phone-number"
import { AuthPageLayout } from "./AuthPageLayout"
import styles from "./AuthForm.module.css"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Cadastro() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  })
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState("")

  const updateField = (event) => {
    const { name, value } = event.target
    const nextValue = name === "phone" ? formatPhoneMask(value) : value
    setFormData((current) => ({ ...current, [name]: nextValue }))
    setFeedback("")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const name = formData.name.trim()
    const email = formData.email.trim()
    const phone = normalizePhoneInput(formData.phone)

    if (!name) {
      const message = "Informe seu nome para continuar."
      setFeedback(message)
      toast.error(message)
      return
    }
    if (!EMAIL_PATTERN.test(email)) {
      const message = USER_ERROR_MESSAGES.invalidEmail
      setFeedback(message)
      toast.error(message)
      return
    }
    if (!isValidE164Phone(phone)) {
      const message = USER_ERROR_MESSAGES.invalidPhone
      setFeedback(message)
      toast.error(message)
      return
    }
    if (formData.password.length < 8) {
      const message = USER_ERROR_MESSAGES.invalidPassword
      setFeedback(message)
      toast.error(message)
      return
    }

    setIsSubmitting(true)
    setFeedback("")

    try {
      const user = await registerUser({
        name,
        email,
        password: formData.password,
        phone,
      })
      setSessionUser(user)
      redirectWithToast(user.userType === "ADMIN" ? "/admin/dashboard" : "/perfil", "Conta criada com sucesso. Boas-vindas!")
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
      formLabel="Cadastro de conta"
      imageAlt="Frascos de esmalte em uma composição de cuidado pessoal"
      imageSrc="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=85"
      visualEyebrow="UM NOVO MOMENTO COMEÇA AQUI"
      visualTitle={
        <>
          <span>Um tempo</span>
          <em>só para você.</em>
        </>
      }
    >
      <section className={styles.formSection} aria-labelledby="register-title">
        <p className={styles.eyebrow}>SEU PRIMEIRO PASSO</p>
        <h1 id="register-title" className={styles.title}>Crie sua conta</h1>
        <p className={styles.subtitle}>
          Seu próximo momento de cuidado começa aqui.
        </p>
        <p className={styles.careNote}>Seu próximo cuidado</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.fieldGroup}>
            <Input
              autoComplete="name"
              aria-describedby="register-name-help"
              className={styles.input}
              label="Nome"
              labelClassName={styles.label}
              maxLength={100}
              name="name"
              onChange={updateField}
              placeholder="Como podemos chamar você?"
              required
              value={formData.name}
            />
            <p className={styles.helper} id="register-name-help">
              O nome que você quer ver no seu perfil.
            </p>
          </div>
          <div className={styles.fieldGroup}>
            <Input
              autoComplete="email"
              aria-describedby="register-email-help"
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
            <p className={styles.helper} id="register-email-help">
              Escolha o e-mail que usará para entrar.
            </p>
          </div>
          <div className={styles.fieldGroup}>
            <Input
              autoComplete="tel"
              aria-describedby="register-phone-help"
              className={styles.input}
              inputMode="tel"
              label="Telefone"
              labelClassName={styles.label}
              maxLength={22}
              name="phone"
              onChange={updateField}
              pattern={MASKED_PHONE_PATTERN}
              placeholder="+55 (11) 99999-9999"
              required
              type="tel"
              value={formData.phone}
            />
            <p className={styles.helper} id="register-phone-help">
              Informe o código do país, DDD e número, por exemplo +55 (11) 99999-9999.
            </p>
          </div>
          <div className={styles.fieldGroup}>
            <Input
              autoComplete="new-password"
              aria-describedby="register-password-help"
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
              className={styles.input}
              label="Senha"
              labelClassName={styles.label}
              maxLength={128}
              minLength={8}
              name="password"
              onChange={updateField}
              placeholder="Digite sua senha (mín. 8 caracteres)"
              required
              type={isPasswordVisible ? "text" : "password"}
              value={formData.password}
            />
            <p className={styles.helper} id="register-password-help">
              Use pelo menos 8 caracteres em uma senha única e difícil de adivinhar.
            </p>
          </div>

          <ButtonAction className={styles.submit} disabled={isSubmitting} type="submit">
            {isSubmitting ? "Cadastrando..." : "Cadastrar"}
          </ButtonAction>

          {feedback ? (
            <p className={styles.feedback} role="status">
              {feedback}
            </p>
          ) : null}
        </form>

        <p className={styles.accountPrompt}>
          Já tem conta?
          <a href="/entrar">Entrar na minha conta ↗</a>
        </p>
      </section>
    </AuthPageLayout>
  )
}
