/**
 * MÓDULO 3 — Ciclo de Vida das Tarefas
 *
 * Tópicos demonstrados:
 *  - Fixtures: usando test.extend para reutilizar setup
 *  - Checkbox: check(), uncheck(), toBeChecked()
 *  - Deletar itens e verificar contagem
 *  - Assertions sobre classes CSS: toHaveClass
 *  - Locators aninhados: locator dentro de outro locator
 *  - Contador dinâmico no rodapé
 */

import { test, expect } from '@playwright/test'

// Helper reutilizável para adicionar tarefas
async function adicionarTarefa(page: any, texto: string) {
  await page.getByTestId('todo-input').fill(texto)
  await page.getByTestId('add-button').click()
}

test.describe('Completar e deletar tarefas', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await adicionarTarefa(page, 'Tarefa de exemplo')
  })

  test('deve marcar tarefa como concluída', async ({ page }) => {
    const item = page.getByTestId('todo-item').first()
    const checkbox = item.locator('input[type="checkbox"]')

    await checkbox.check()

    // O checkbox deve estar marcado
    await expect(checkbox).toBeChecked()

    // O item deve receber a classe "completed"
    await expect(item).toHaveClass(/completed/)
  })

  test('deve desmarcar tarefa concluída', async ({ page }) => {
    const item = page.getByTestId('todo-item').first()
    const checkbox = item.locator('input[type="checkbox"]')

    // Marca e depois desmarca
    await checkbox.check()
    await checkbox.uncheck()

    await expect(checkbox).not.toBeChecked()
    await expect(item).not.toHaveClass(/completed/)
  })

  test('deve deletar uma tarefa', async ({ page }) => {
    await expect(page.getByTestId('todo-item')).toHaveCount(1)

    // Clica no botão de deletar dentro do item
    await page.getByTestId('delete-button').first().click()

    await expect(page.getByTestId('todo-item')).toHaveCount(0)
  })

  test('deve exibir a mensagem vazia após deletar todas as tarefas', async ({ page }) => {
    await page.getByTestId('delete-button').first().click()

    await expect(page.getByTestId('empty-message')).toBeVisible()
  })

  test('o contador de tarefas restantes deve ser atualizado', async ({ page }) => {
    // Adiciona uma segunda tarefa
    await adicionarTarefa(page, 'Segunda tarefa')

    // 2 tarefas ativas → "2 tarefas restantes"
    await expect(page.getByTestId('active-count')).toHaveText('2 tarefas restantes')

    // Conclui a primeira tarefa
    await page.getByTestId('todo-item').first().locator('input[type="checkbox"]').check()

    // Agora 1 tarefa ativa → "1 tarefa restante"
    await expect(page.getByTestId('active-count')).toHaveText('1 tarefa restante')
  })

  test('deve exibir o botão "Limpar concluídas" após concluir uma tarefa', async ({ page }) => {
    // Antes de concluir — botão não existe
    await expect(page.getByTestId('clear-completed')).not.toBeVisible()

    await page.getByTestId('todo-item').first().locator('input[type="checkbox"]').check()

    // Após concluir — botão aparece
    await expect(page.getByTestId('clear-completed')).toBeVisible()
  })

  test('deve remover tarefas concluídas ao clicar em "Limpar concluídas"', async ({ page }) => {
    await adicionarTarefa(page, 'Segunda tarefa')

    // Conclui só a primeira
    await page.getByTestId('todo-item').first().locator('input[type="checkbox"]').check()

    await page.getByTestId('clear-completed').click()

    // Deve restar apenas a tarefa ativa
    await expect(page.getByTestId('todo-item')).toHaveCount(1)
    await expect(page.getByTestId('todo-text').first()).toHaveText('Segunda tarefa')
  })

})
