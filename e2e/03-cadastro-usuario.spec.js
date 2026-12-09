import { test, expect } from "./fixtures/evidence.js"
import { buildUniqueClient } from "./fixtures/test-data.js"

test.use({ evidenceName: "cenario-03-cadastro-usuario" })

test("Cenário 3: Cadastro de usuário válido realiza login automaticamente após o cadastro", async ({ page }) => {
  const newUser = buildUniqueClient()

  await page.goto("/cadastro")

  await expect(page.getByRole("heading", { name: "Crie sua conta" })).toBeVisible()

  await page.getByRole("textbox", { name: "Nome" }).fill(newUser.name)
  await page.getByRole("textbox", { name: "E-mail" }).fill(newUser.email)
  await page.getByRole("textbox", { name: "Telefone" }).fill(newUser.phone)
  await page.getByRole("textbox", { name: "Senha" }).fill(newUser.password)
  await page.getByRole("button", { name: "Cadastrar" }).click()

  await expect(page).toHaveURL(/\/perfil$/)
  await expect(page.getByRole("heading", { name: "Meu perfil", level: 1 })).toBeVisible()
  await expect(page.getByRole("heading", { name: newUser.name, level: 2 })).toBeVisible()
  await expect(page.getByText(newUser.email)).toBeVisible()
  await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible()
  await expect(page.getByRole("navigation", { name: "Navegação da página" }).getByRole("link", { name: "Minha agenda" })).toBeVisible()
})
