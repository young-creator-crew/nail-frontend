import { AppointmentBooking } from "../../../features/appointment-booking/ui/AppointmentBooking"
import { ButtonBack } from "../../../shared/ui/button-back/ButtonBack"
import styles from "./AppointmentPage.module.css"

export function AppointmentPage() {
  const serviceId = new URLSearchParams(window.location.search).get("serviceId")
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Um tempo para você</p>
          <h1 className={styles.title}>Agendar atendimento</h1>
          <p className={styles.description}>Escolha uma data e veja os horários disponíveis para o seu atendimento.</p>
        </header>

        <ButtonBack className={styles.backLink} href={serviceId ? `/servicos/${encodeURIComponent(serviceId)}` : "/servicos"}>
          {serviceId ? "Voltar ao serviço" : "Voltar aos serviços"}
        </ButtonBack>

        <AppointmentBooking />
      </div>
    </main>
  )
}
