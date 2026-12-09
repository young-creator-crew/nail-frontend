import { test, expect } from "./fixtures/evidence.js"
import { BASE_CLIENT, SEED_SERVICES } from "./fixtures/test-data.js"

test.use({ evidenceName: "cenario-04-agendamento-cliente" })

const MONTH_ABBR = {
  janeiro: "jan",
  fevereiro: "fev",
  "março": "mar",
  abril: "abr",
  maio: "mai",
  junho: "jun",
  julho: "jul",
  agosto: "ago",
  setembro: "set",
  outubro: "out",
  novembro: "nov",
  dezembro: "dez",
}

function toAgendaDateLabel(ariaDateLabel) {
  const match = ariaDateLabel.match(/^(\d{1,2})\s+de\s+([^\s]+)\s+de\s+(\d{4})$/i)
  if (!match) return ariaDateLabel
  const day = match[1].padStart(2, "0")
  const month = MONTH_ABBR[match[2].toLowerCase()] || match[2].slice(0, 3).toLowerCase()
  const year = match[3]
  return `${day} ${month} ${year}`
}

async function selectFirstAvailableDateAndTime(page) {
  const calendar = page.getByRole("group", { name: "Calendário" })
  const timeList = page.getByRole("region", { name: "Horários disponíveis" })

  for (let monthOffset = 0; monthOffset < 3; monthOffset += 1) {
    if (monthOffset > 0) {
      await page.getByRole("button", { name: "Próximo mês" }).click()
    }

    const enabledDays = calendar.locator("button:not([disabled])")
    const count = await enabledDays.count()
    // Começa alguns dias à frente para evitar datas quase cheias ou passadas do próprio dia
    const startIndex = monthOffset === 0 ? Math.min(5, Math.max(0, count - 1)) : 0

    for (let i = startIndex; i < count; i += 1) {
      const dayButton = enabledDays.nth(i)
      const ariaDate = await dayButton.getAttribute("aria-label")
      await dayButton.click()

      await expect(timeList.getByText("Carregando horários...")).toBeHidden()
      const timeButtons = timeList.locator("button").filter({ hasText: /^\d{2}:\d{2}$/ })
      if ((await timeButtons.count()) > 0) {
        const chosenTimeButton = timeButtons.first()
        const selectedTime = (await chosenTimeButton.innerText()).trim()
        await chosenTimeButton.click()
        return {
          agendaDate: toAgendaDateLabel(ariaDate || ""),
          selectedTime,
        }
      }
    }
  }

  throw new Error("Nenhum horário disponível encontrado nos próximos 3 meses para realizar o agendamento.")
}

test("Cenário 4: Realização de agendamento por cliente e exibição em Minha agenda", async ({ page }) => {
  const targetService = SEED_SERVICES.banhoDeGel

  // 1. Login como cliente base
  await page.goto("/entrar")
  await page.getByRole("textbox", { name: "E-mail" }).fill(BASE_CLIENT.email)
  await page.getByRole("textbox", { name: "Senha" }).fill(BASE_CLIENT.password)
  await page.getByRole("button", { name: "Entrar" }).click()
  await expect(page).toHaveURL(/\/perfil$/)

  // 2. Navega para o catálogo de serviços e seleciona um serviço da massa
  await page.getByRole("navigation", { name: "Navegação da página" }).getByRole("link", { name: "Serviços" }).click()
  await expect(page).toHaveURL(/\/servicos$/)

  await page.getByRole("link", { name: new RegExp(`^${targetService.name}: ver detalhes$`) }).click()
  await expect(page.getByRole("heading", { name: targetService.name, level: 1 })).toBeVisible()

  await page.getByRole("link", { name: "Agendar este serviço" }).click()
  await expect(page).toHaveURL(/\/agendamento\?serviceId=/)
  await expect(page.getByRole("heading", { name: "Agendar atendimento", level: 1 })).toBeVisible()

  // 3. Seleciona uma data e um horário disponível e confirma o agendamento
  const { agendaDate, selectedTime } = await selectFirstAvailableDateAndTime(page)
  await expect(page.getByLabel("Resumo do agendamento")).toBeVisible()

  await page.getByRole("button", { name: "Confirmar agendamento" }).click()

  // 4. Valida redirecionamento e aparição do agendamento em "Minha agenda"
  await expect(page).toHaveURL(/\/agenda$/)
  await expect(page.getByRole("heading", { name: "Minha agenda", level: 1 })).toBeVisible()

  const upcomingRegion = page.getByRole("region", { name: "Próximos agendamentos" })
  const perPageSelect = upcomingRegion.getByLabel("Por página")
  if (await perPageSelect.isVisible()) {
    await perPageSelect.selectOption("100")
  }

  const appointmentRow = upcomingRegion
    .locator("tbody tr")
    .filter({ hasText: targetService.name })
    .filter({ hasText: agendaDate })
    .filter({ hasText: selectedTime })

  await expect(appointmentRow.first()).toBeVisible()
  await expect(appointmentRow.first()).toContainText(targetService.priceFormatted)
  await expect(appointmentRow.first()).toContainText("Agendado")
})
