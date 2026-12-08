import { useState } from "react"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { ButtonBack } from "../../../shared/ui/button-back/ButtonBack"
import { Input } from "../../../shared/ui/text-input/Input"
import { Modal } from "../../../shared/ui/modal/Modal"
import { toast } from "../../../shared/ui/toast/toast"
import styles from "./ServiceForm.module.css"

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"]
const maxImageSize = 5 * 1024 * 1024

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message
    || (error instanceof Error ? error.message : fallback)
}

export function ServiceForm({
  initialService,
  isEditing = false,
  isLoading = false,
  loadError = "",
  onDelete,
  onSubmit,
}) {
  const [form, setForm] = useState(() => ({
    name: initialService?.serviceName ?? "",
    description: initialService?.serviceDescription ?? "",
    price: initialService?.options?.[0]?.price ?? "",
    estimatedDurationMinutes: initialService?.options?.[0]?.durationMinutes ?? "",
  }))
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(initialService?.photoUrl ?? "")
  const [feedback, setFeedback] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const reportError = (message) => {
    setFeedback(message)
    toast.error(message)
  }

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFeedback("")
  }

  const selectImage = (event) => {
    const image = event.target.files?.[0] ?? null
    event.target.value = ""

    if (!image) {
      return
    }
    if (!allowedImageTypes.includes(image.type)) {
      reportError("Escolha uma imagem JPEG, PNG ou WebP.")
      return
    }
    if (image.size > maxImageSize) {
      reportError("A imagem deve ter no máximo 5 MB.")
      return
    }

    setFeedback("")
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSelectedImage(image)
        setImagePreview(reader.result)
      } else {
        reportError("Não foi possível carregar a prévia da imagem.")
      }
    }
    reader.onerror = () => {
      reportError("Não foi possível carregar a prévia da imagem.")
    }
    reader.readAsDataURL(image)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFeedback("")
    setIsSubmitting(true)

    try {
      await onSubmit({
        ...form,
        price: Number(form.price),
        estimatedDurationMinutes: Number(form.estimatedDurationMinutes),
        image: selectedImage,
      })
    } catch (error) {
      reportError(getErrorMessage(error, "Não foi possível salvar o serviço."))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    setFeedback("")
    try {
      await onDelete()
    } catch (error) {
      reportError(getErrorMessage(error, "Não foi possível desativar o serviço."))
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <p className={styles.message} role="status">Carregando serviço...</p>
        </div>
      </main>
    )
  }

  if (loadError) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <ButtonBack className={styles.backLink} href="/admin/meus-servicos">Meus serviços</ButtonBack>
          <p className={styles.error} role="alert">{loadError}</p>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Seu portfólio, do seu jeito</p>
          <h1 className={styles.title}>{isEditing ? "Editar serviço" : "Novo serviço"}</h1>
          <p className={styles.description}>{isEditing ? "Atualize as informações do seu serviço." : "Apresente um novo cuidado com a sua assinatura."}</p>
        </header>
        <ButtonBack href="/admin/meus-servicos">Meus serviços</ButtonBack>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.imageField}>
            <p className={styles.eyebrow}>Foto do serviço</p>
            <input
              accept="image/jpeg,image/png,image/webp"
              className={styles.fileInput}
              id="service-image"
              onChange={selectImage}
              type="file"
            />
            <label className={styles.imagePicker} htmlFor="service-image">
              {imagePreview ? (
                <img src={imagePreview} alt="Prévia da foto do serviço" />
              ) : (
                <span className={styles.imagePrompt}>
                  <span className={styles.plus} aria-hidden="true">+</span>
                  Adicionar foto do serviço
                  <span className={styles.imageHelp}>Escolha uma imagem que valorize o seu trabalho.</span>
                </span>
                )}
            </label>
            {imagePreview && (
              <label className={styles.changeImage} htmlFor="service-image">
                {selectedImage ? "Trocar foto" : "Alterar foto"}
              </label>
            )}
            <p className={styles.imageHelp}>A fotografia é o primeiro contato com o seu cuidado.</p>
          </div>

          <div className={styles.fields}>
            <Input
              autoComplete="off"
              label="Título do serviço"
              labelClassName={styles.label}
              name="name"
              onChange={updateField}
              required
              value={form.name}
            />

            <div className={styles.field}>
              <label className={styles.label} htmlFor="service-description">
                Descrição
              </label>
              <textarea
                className={styles.textarea}
                id="service-description"
                name="description"
                onChange={updateField}
                required
                rows="4"
                value={form.description}
              />
            </div>

            <Input
              label="Preço (R$)"
              labelClassName={styles.label}
              min="0"
              name="price"
              onChange={updateField}
              required
              step="0.01"
              type="number"
              value={form.price}
            />

            <Input
              label="Duração estimada (minutos)"
              labelClassName={styles.label}
              min="1"
              name="estimatedDurationMinutes"
              onChange={updateField}
              required
              step="1"
              type="number"
              value={form.estimatedDurationMinutes}
            />

            {feedback && !isConfirmingDelete && (
              <p className={styles.feedback} role="alert">{feedback}</p>
            )}
          </div>

          <div className={styles.actions}>
            {isEditing && (
              <button
                className={styles.deleteButton}
                disabled={isSubmitting || isDeleting}
                onClick={() => { setFeedback(""); setIsConfirmingDelete(true) }}
                type="button"
              >
                Desativar serviço
              </button>
            )}
            <ButtonAction className={styles.cancelButton} disabled={isSubmitting || isDeleting} onClick={() => window.location.assign("/admin/meus-servicos")}>Cancelar</ButtonAction>
            <ButtonAction
              className={styles.submitButton}
              disabled={isSubmitting || isDeleting}
              type="submit"
            >
              {isSubmitting
                ? "Salvando..."
                : isEditing
                  ? "Salvar alterações"
                  : "Salvar serviço"}
            </ButtonAction>
          </div>
        </form>
      </div>
      {isConfirmingDelete && (
        <Modal title="Desativar serviço?" eyebrow="CONFIRMAR AÇÃO" wide busy={isDeleting} onClose={() => setIsConfirmingDelete(false)}>
          <div className={styles.deleteConfirmation}>
            <p>Deseja desativar este serviço do seu portfólio?</p>
            {feedback && <p className={styles.feedback} role="alert">{feedback}</p>}
            <div className={styles.deleteActions}>
              <ButtonAction className={styles.cancelButton} disabled={isDeleting} onClick={() => setIsConfirmingDelete(false)} data-initial-focus>Manter serviço</ButtonAction>
              <ButtonAction className={styles.confirmDeleteButton} disabled={isDeleting} icon="" onClick={handleDelete}>
                {isDeleting ? "Desativando..." : "Confirmar desativação"}
              </ButtonAction>
            </div>
          </div>
        </Modal>
      )}
    </main>
  )
}
