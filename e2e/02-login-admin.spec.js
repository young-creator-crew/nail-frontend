import { test, expect } from "./fixtures/evidence.js"
import { BASE_ADMIN } from "./fixtures/test-data.js"

test.use({ evidenceName: "cenario-02-login-admin" })

test("Cenário 2: Login bem-sucedido em conta administrativa redireciona para a tela de dashboard", async ({ page }) => {
  await page.goto("/entrar")

  await expect(page.getByRole("heading", { name: "Entre na sua conta" })).toBeVisible()

  await page.getByRole("textbox", { name: "E-mail" }).fill(BASE_ADMIN.email)
  await page.getByRole("textbox", { name: "Senha" }).fill(BASE_ADMIN.password)
  await page.getByRole("button", { name: "Entrar" }).click()

  await expect(page).toHaveURL(/\/admin\/dashboard$/)
  await expect(page.getByRole("heading", { name: "Dashboard administrativo", level: 1 })).toBeVisible()
  await expect(page.getByRole("region", { name: "Indicadores do dashboard" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Agendamentos criados e concluídos" })).toBeVisible()
  await expect(page.getByRole("navigation", { name: "Navegação da página" }).getByRole("link", { name: "Dashboard" })).toBeVisible()
})
