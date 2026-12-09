import { test, expect } from "./fixtures/evidence.js"
import { BASE_ADMIN, buildUniqueService } from "./fixtures/test-data.js"

test.use({ evidenceName: "cenario-05-criacao-servico" })

test("Cenário 5: Criação de novo serviço pelo administrador e exibição na aba Catálogo", async ({ page }) => {
  const newService = buildUniqueService()

  // 1. Login como administrador base
  await page.goto("/entrar")
  await page.getByRole("textbox", { name: "E-mail" }).fill(BASE_ADMIN.email)
  await page.getByRole("textbox", { name: "Senha" }).fill(BASE_ADMIN.password)
  await page.getByRole("button", { name: "Entrar" }).click()
  await expect(page).toHaveURL(/\/admin\/dashboard$/)

  // 2. Acessa Meus serviços -> Novo serviço
  const topNav = page.getByRole("navigation", { name: "Navegação da página" })
  await topNav.getByRole("link", { name: "Meus serviços" }).click()
  await expect(page).toHaveURL(/\/admin\/meus-servicos$/)

  await page.getByRole("link", { name: "Novo serviço" }).click()
  await expect(page).toHaveURL(/\/admin\/meus-servicos\/adicionar$/)
  await expect(page.getByRole("heading", { name: "Novo serviço", level: 1 })).toBeVisible()

  // 3. Preenche o formulário do serviço e salva
  await page.getByRole("textbox", { name: "Título do serviço" }).fill(newService.name)
  await page.getByRole("textbox", { name: "Descrição" }).fill(newService.description)
  await page.getByRole("textbox", { name: "Preço" }).fill(newService.priceDigits)
  await page.getByRole("spinbutton", { name: "Duração estimada (minutos)" }).fill(newService.durationMinutes)
  await page.getByRole("button", { name: "Salvar serviço" }).click()

  await expect(page).toHaveURL(/\/admin\/meus-servicos$/)

  // 4. Navega para a aba Catálogo e confirma que o serviço recém-criado aparece
  await topNav.getByRole("link", { name: "Catálogo" }).click()
  await expect(page).toHaveURL(/\/admin\/servicos$/)
  await expect(page.getByRole("heading", { name: "Serviços e inspirações", level: 1 })).toBeVisible()

  await page.getByRole("searchbox", { name: "Buscar um serviço" }).fill(newService.name)

  const catalogRegion = page.getByRole("region", { name: "Catálogo de serviços" })
  await expect(catalogRegion.getByRole("heading", { name: newService.name, level: 2 })).toBeVisible()
  await expect(catalogRegion.getByText(newService.description)).toBeVisible()
  await expect(catalogRegion.getByText(newService.priceFormatted)).toBeVisible()
})
