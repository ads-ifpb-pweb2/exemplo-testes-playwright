/**
 * MÓDULO 4 — Recursos Avançados
 *
 * Tópicos demonstrados:
 *  - Filtros de tarefas (Ativas / Concluídas / Todas)
 *  - Screenshots: page.screenshot()
 *  - expect.soft() — falha suave, continua o teste
 *  - waitFor e timeouts
 *  - Interceptar requisições: page.route() (mock de API)
 *  - Acessibilidade: getByRole, getByLabel
 *  - Múltiplos contextos/browsers (demonstração conceitual)
 */

import { test, expect } from '@playwright/test'

async function adicionarTarefa(page: any, texto: string) {
  await page.getByTestId('todo-input').fill(texto)
  await page.getByTestId('add-button').click()
}

// -------------------------------------------------------------------
// FILTROS
// -------------------------------------------------------------------
test.describe('Filtros de tarefas', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await adicionarTarefa(page, 'Tarefa ativa 1')
    await adicionarTarefa(page, 'Tarefa ativa 2')
    await adicionarTarefa(page, 'Tarefa concluída')

    // Conclui apenas a terceira tarefa
    const items = page.getByTestId('todo-item')
    await items.nth(2).locator('input[type="checkbox"]').check()
  })

  test('filtro "Ativas" deve mostrar somente tarefas não concluídas', async ({ page }) => {
    await page.getByTestId('filter-active').click()

    await expect(page.getByTestId('todo-item')).toHaveCount(2)
    await expect(page.getByText('Tarefa concluída')).not.toBeVisible()
  })

  test('filtro "Concluídas" deve mostrar somente tarefas concluídas', async ({ page }) => {
    await page.getByTestId('filter-completed').click()

    await expect(page.getByTestId('todo-item')).toHaveCount(1)
    await expect(page.getByText('Tarefa concluída')).toBeVisible()
  })

  test('filtro "Todas" deve mostrar todas as tarefas', async ({ page }) => {
    // Aplica um filtro e depois volta para "Todas"
    await page.getByTestId('filter-active').click()
    await page.getByTestId('filter-all').click()

    await expect(page.getByTestId('todo-item')).toHaveCount(3)
  })

  test('deve exibir mensagem quando nenhuma tarefa corresponde ao filtro', async ({ page }) => {
    // Remove as tarefas ativas para que "Ativas" fique vazio
    await page.getByTestId('filter-all').click()
    const items = page.getByTestId('todo-item')

    // Conclui as duas tarefas ativas
    await items.nth(0).locator('input[type="checkbox"]').check()
    await items.nth(1).locator('input[type="checkbox"]').check()

    await page.getByTestId('filter-active').click()

    await expect(page.getByTestId('empty-filter-message')).toBeVisible()
  })

})

// -------------------------------------------------------------------
// SCREENSHOTS
// -------------------------------------------------------------------
test.describe('Screenshots', () => {

  test('captura screenshot da lista com tarefas', async ({ page }) => {
    await page.goto('/')
    await adicionarTarefa(page, 'Aprender Playwright')
    await adicionarTarefa(page, 'Escrever testes')
    await adicionarTarefa(page, 'Refatorar código')

    // Conclui a primeira tarefa
    await page.getByTestId('todo-item').first().locator('input[type="checkbox"]').check()

    // Salva screenshot de toda a página
    await page.screenshot({ path: 'test-results/screenshot-lista.png', fullPage: true })

    // Screenshot de um elemento específico usando data-testid
    const app = page.getByTestId('app-container')
    await app.screenshot({ path: 'test-results/screenshot-app.png' })
  })

})

// -------------------------------------------------------------------
// EXPECT SOFT — falha suave
// -------------------------------------------------------------------
test.describe('Soft assertions', () => {

  test('verifica múltiplos elementos sem parar no primeiro erro', async ({ page }) => {
    await page.goto('/')
    await adicionarTarefa(page, 'Tarefa 1')
    await adicionarTarefa(page, 'Tarefa 2')

    // expect.soft() NÃO interrompe o teste em caso de falha;
    // todos os erros são acumulados e reportados juntos no final.
    await expect.soft(page.getByTestId('todo-item')).toHaveCount(2)
    await expect.soft(page.getByTestId('active-count')).toContainText('2')
    await expect.soft(page.getByTestId('add-button')).toBeDisabled()   // campo vazio → desabilitado
    await expect.soft(page.getByTestId('footer')).toBeVisible()

    // expect() normal — interromperia imediatamente
    await expect(page.getByTestId('todo-list')).toBeVisible()
  })

})

// -------------------------------------------------------------------
// ACESSIBILIDADE — locators semânticos
// -------------------------------------------------------------------
test.describe('Locators semânticos e acessibilidade', () => {

  test('deve operar usando aria-label', async ({ page }) => {
    await page.goto('/')
    await adicionarTarefa(page, 'Comprar pão')

    // Localiza o checkbox pela aria-label definida no componente
    const checkbox = page.getByLabel('Marcar "Comprar pão" como concluída')
    await checkbox.check()
    await expect(checkbox).toBeChecked()

    // Localiza o botão de deletar pela aria-label
    const deleteBtn = page.getByLabel('Deletar "Comprar pão"')
    await deleteBtn.click()

    await expect(page.getByTestId('todo-item')).toHaveCount(0)
  })

  test('os filtros devem ser acessíveis por role=group', async ({ page }) => {
    await page.goto('/')
    await adicionarTarefa(page, 'Tarefa qualquer')

    // Localiza o grupo de filtros pelo aria-label do elemento pai
    const filterGroup = page.getByRole('group', { name: 'Filtros de tarefas' })
    await expect(filterGroup).toBeVisible()

    // Clica no botão "Ativas" dentro do grupo
    await filterGroup.getByRole('button', { name: 'Ativas' }).click()
    await expect(page.getByTestId('filter-active')).toHaveClass(/active/)
  })

})
