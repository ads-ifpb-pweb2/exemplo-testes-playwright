/**
 * MÓDULO 2 — Interação com Formulários
 *
 * Tópicos demonstrados:
 *  - Digitando texto: fill(), type()
 *  - Pressionando teclas: press()
 *  - Clicando: click()
 *  - Verificando estado após ação: toHaveValue, toHaveCount, toBeEnabled
 *  - Limpeza automática com beforeEach
 */

import { test, expect } from '@playwright/test'

test.describe('Adicionar tarefas', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('deve habilitar o botão ao digitar no campo', async ({ page }) => {
    const input = page.getByTestId('todo-input')
    const button = page.getByTestId('add-button')

    // Antes de digitar — botão desabilitado
    await expect(button).toBeDisabled()

    await input.fill('Comprar leite')

    // Após digitar — botão habilitado
    await expect(button).toBeEnabled()
  })

  test('deve adicionar tarefa ao clicar no botão', async ({ page }) => {
    await page.getByTestId('todo-input').fill('Estudar Playwright')
    await page.getByTestId('add-button').click()

    // A tarefa deve aparecer na lista
    const item = page.getByTestId('todo-item')
    await expect(item).toBeVisible()
    await expect(page.getByTestId('todo-text').first()).toHaveText('Estudar Playwright')
  })

  test('deve adicionar tarefa ao pressionar Enter', async ({ page }) => {
    const input = page.getByTestId('todo-input')

    await input.fill('Fazer exercícios')
    // Simula a tecla Enter — alternativa ao clique no botão
    await input.press('Enter')

    await expect(page.getByTestId('todo-item')).toHaveCount(1)
  })

  test('deve limpar o campo após adicionar a tarefa', async ({ page }) => {
    const input = page.getByTestId('todo-input')

    await input.fill('Ler um livro')
    await input.press('Enter')

    // O campo deve estar vazio após a submissão
    await expect(input).toHaveValue('')
  })

  test('não deve adicionar tarefa com texto vazio ou só espaços', async ({ page }) => {
    const input = page.getByTestId('todo-input')

    // Digita só espaços
    await input.fill('   ')

    // O botão deve permanecer desabilitado (valor é vazio após trim)
    await expect(page.getByTestId('add-button')).toBeDisabled()
  })

  test('deve adicionar múltiplas tarefas em sequência', async ({ page }) => {
    const tarefas = ['Tarefa A', 'Tarefa B', 'Tarefa C']

    for (const tarefa of tarefas) {
      await page.getByTestId('todo-input').fill(tarefa)
      await page.getByTestId('add-button').click()
    }

    // Verifica que todas as 3 tarefas foram adicionadas
    await expect(page.getByTestId('todo-item')).toHaveCount(3)
  })

})
