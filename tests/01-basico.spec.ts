/**
 * MÓDULO 1 — Conceitos Básicos
 *
 * Tópicos demonstrados:
 *  - Estrutura de um arquivo de teste (test, describe)
 *  - Navegação: page.goto()
 *  - Locators: getByTestId, getByRole, getByPlaceholder, getByText, locator
 *  - Assertions básicas: toHaveTitle, toBeVisible, toHaveText, toBeDisabled
 */

import { test, expect } from '@playwright/test'

// describe() agrupa testes relacionados
test.describe('Página inicial', () => {

  // beforeEach roda antes de cada teste dentro do describe
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('deve ter o título correto na aba do navegador', async ({ page }) => {
    // Verifica o <title> da página
    await expect(page).toHaveTitle(/Lista de Tarefas/)
  })

  test('deve exibir o cabeçalho principal', async ({ page }) => {
    // Locator por papel semântico (role) — boas práticas de acessibilidade
    const heading = page.getByRole('heading', { name: 'Lista de Tarefas' })
    await expect(heading).toBeVisible()
  })

  test('deve exibir o campo de entrada de texto', async ({ page }) => {
    // Locator pelo placeholder
    const input = page.getByPlaceholder('O que precisa ser feito?')
    await expect(input).toBeVisible()
  })

  test('deve exibir o botão "Adicionar"', async ({ page }) => {
    // Locator pelo papel + nome
    const button = page.getByRole('button', { name: 'Adicionar' })
    await expect(button).toBeVisible()
  })

  test('botão "Adicionar" deve estar desabilitado quando o campo está vazio', async ({ page }) => {
    const button = page.getByTestId('add-button')
    await expect(button).toBeDisabled()
  })

  test('deve exibir a mensagem de lista vazia', async ({ page }) => {
    // getByText localiza elemento pelo conteúdo de texto
    const emptyMsg = page.getByTestId('empty-message')
    await expect(emptyMsg).toBeVisible()
    await expect(emptyMsg).toHaveText('Nenhuma tarefa adicionada ainda.')
  })

  test('a URL da página deve ser a raiz', async ({ page }) => {
    expect(page.url()).toBe('http://localhost:5173/')
  })

})
