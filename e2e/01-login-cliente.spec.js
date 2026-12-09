import { test, expect } from "./fixtures/evidence.js"
import { BASE_CLIENT } from "./fixtures/test-data.js"

test.use({ evidenceName: "cenario-01-login-cliente" })

test("Cenário 1: Login bem-sucedido em conta de cliente redireciona para a tela de perfil", async ({ page }) => {
  await page.goto("/entrar")

  await expect(page.getByRole("heading", { name: "Entre na sua conta" })).toBeVisible()

  await page.getByRole("textbox", { name: "E-mail" }).fill(BASE_CLIENT.email)
  await page.getByRole("textbox", { name: "Senha" }).fill(BASE_CLIENT.password)
  await page.getByRole("button", { name: "Entrar" }).click()

  await expect(page).toHaveURL(/\/perfil$/)
  await expect(page.getByRole("heading", { name: "Meu perfil", level: 1 })).toBeVisible()
  await expect(page.getByText(BASE_CLIENT.email)).toBeVisible()
  await expect(page.getByRole("region", { name: "Próximos agendamentos" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible()
})
