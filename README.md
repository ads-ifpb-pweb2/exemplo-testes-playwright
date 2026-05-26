# Exemplo de Testes com Playwright

Projeto demonstrativo criado para a disciplina **Programação Web II (PWEB2) — IFPB**.

A aplicação é uma **Lista de Tarefas** construída com React + Vite + TypeScript + TailwindCSS. Os testes são organizados em quatro módulos progressivos, do mais simples ao mais avançado, cobrindo os principais recursos do Playwright.

---

## Pré-requisitos

- Node.js 18+
- npm 9+

## Instalação

```bash
npm install
npx playwright install
```

## Comandos

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm test` | Roda todos os testes (headless) |
| `npm run test:headed` | Roda os testes com o browser visível |
| `npm run test:ui` | Abre a interface visual do Playwright |
| `npm run test:report` | Abre o relatório HTML da última execução |

> O Playwright inicia o servidor `npm run dev` automaticamente antes dos testes — não é necessário rodá-lo manualmente.

---

## Estrutura do projeto

```
├── src/
│   ├── App.tsx          # Componente principal (Lista de Tarefas)
│   ├── App.css          # Estilos (TailwindCSS via classes utilitárias)
│   └── index.css        # Ponto de entrada do Tailwind
├── tests/
│   ├── 01-basico.spec.ts
│   ├── 02-formulario.spec.ts
│   ├── 03-tarefas.spec.ts
│   └── 04-avancado.spec.ts
└── playwright.config.ts
```

---

## Módulos de teste

### Módulo 1 — Conceitos Básicos (`01-basico.spec.ts`)

Introdução à estrutura de um teste Playwright e aos primeiros tipos de locators e assertions.

#### Conceitos apresentados

**Estrutura de um teste**

```ts
import { test, expect } from '@playwright/test'

test.describe('nome do grupo', () => {
  test.beforeEach(async ({ page }) => { /* roda antes de cada teste */ })

  test('descrição do teste', async ({ page }) => {
    // corpo do teste
  })
})
```

- `test.describe` — agrupa testes relacionados
- `test.beforeEach` — hook executado automaticamente antes de cada `test()`
- `page` — objeto que representa uma aba do browser; é injetado via *fixture*

**Navegação**

| API | O que faz |
|---|---|
| `page.goto('/')` | Navega para a URL (relativa ao `baseURL` do config) |
| `page.url()` | Retorna a URL atual como string |

**Locators** — formas de encontrar elementos

| API | Quando usar |
|---|---|
| `page.getByTestId('id')` | Busca por `data-testid` — recomendado para testes |
| `page.getByRole('heading', { name })` | Busca por papel ARIA (heading, button, input…) |
| `page.getByPlaceholder('texto')` | Busca pelo atributo `placeholder` do input |
| `page.getByText('texto')` | Busca pelo conteúdo textual visível |

**Assertions** — verificações sobre o estado da página

| API | O que verifica |
|---|---|
| `expect(page).toHaveTitle(/regex/)` | Título da aba do browser |
| `expect(locator).toBeVisible()` | Elemento está visível na tela |
| `expect(locator).toHaveText('...')` | Texto exato do elemento |
| `expect(locator).toBeDisabled()` | Elemento está desabilitado |

#### Casos de teste

| Teste | O que valida |
|---|---|
| Título correto na aba do navegador | `toHaveTitle` com expressão regular |
| Exibir o cabeçalho principal | `getByRole('heading')` + `toBeVisible` |
| Exibir o campo de entrada | `getByPlaceholder` + `toBeVisible` |
| Exibir o botão "Adicionar" | `getByRole('button')` + `toBeVisible` |
| Botão desabilitado com campo vazio | `getByTestId` + `toBeDisabled` |
| Mensagem de lista vazia | `toBeVisible` + `toHaveText` |
| URL da página | `page.url()` + `toBe` |

---

### Módulo 2 — Interação com Formulários (`02-formulario.spec.ts`)

Como simular ações do usuário em campos de texto e botões.

#### Conceitos apresentados

**Ações em elementos**

| API | O que faz |
|---|---|
| `locator.fill('texto')` | Preenche um campo de texto (limpa antes de digitar) |
| `locator.press('Enter')` | Simula o pressionamento de uma tecla |
| `locator.click()` | Clica no elemento |

**Assertions de estado após ação**

| API | O que verifica |
|---|---|
| `expect(locator).toBeEnabled()` | Elemento está habilitado (oposto de `toBeDisabled`) |
| `expect(locator).toHaveValue('...')` | Valor atual de um input de texto |
| `expect(locator).toHaveCount(n)` | Número de elementos encontrados pelo locator |

**Padrão de setup reutilizável**

O `beforeEach` navega para `/` antes de cada teste, garantindo que cada caso comece com um estado limpo e independente dos demais.

#### Casos de teste

| Teste | O que valida |
|---|---|
| Habilitar o botão ao digitar | Transição `disabled → enabled` após `fill()` |
| Adicionar tarefa clicando no botão | `fill()` + `click()` + `toBeVisible` + `toHaveText` |
| Adicionar tarefa pressionando Enter | `fill()` + `press('Enter')` + `toHaveCount` |
| Limpar o campo após adicionar | `toHaveValue('')` após submissão |
| Não adicionar tarefa com espaços | `fill('   ')` → botão permanece `disabled` |
| Adicionar múltiplas tarefas em sequência | Loop de `fill()` + `click()` → `toHaveCount(3)` |

---

### Módulo 3 — Ciclo de Vida das Tarefas (`03-tarefas.spec.ts`)

Interações mais complexas envolvendo checkboxes, exclusão de itens e estado dinâmico.

#### Conceitos apresentados

**Funções auxiliares (helpers)**

Ao invés de repetir a sequência `fill + click` em cada teste, ela é extraída em uma função reutilizável:

```ts
async function adicionarTarefa(page: Page, texto: string) {
  await page.getByTestId('todo-input').fill(texto)
  await page.getByTestId('add-button').click()
}
```

O `beforeEach` usa essa função para já deixar uma tarefa criada antes de cada teste do módulo.

**Checkboxes**

| API | O que faz |
|---|---|
| `locator.check()` | Marca o checkbox |
| `locator.uncheck()` | Desmarca o checkbox |
| `expect(locator).toBeChecked()` | Verifica que está marcado |
| `expect(locator).not.toBeChecked()` | Verifica que está desmarcado |

**Locators aninhados**

É possível buscar um elemento *dentro* de outro locator, restringindo o escopo da busca:

```ts
// Pega o checkbox que está DENTRO do primeiro item da lista
const item = page.getByTestId('todo-item').first()
const checkbox = item.locator('input[type="checkbox"]')
```

**Assertions de classe CSS**

```ts
// Verifica se o elemento possui a classe "completed" (aceita regex)
await expect(item).toHaveClass(/completed/)

// Verifica ausência
await expect(item).not.toHaveClass(/completed/)
```

**Seleção por índice**

| API | O que faz |
|---|---|
| `locator.first()` | Primeiro elemento do conjunto |
| `locator.nth(n)` | Elemento de índice `n` (base zero) |

#### Casos de teste

| Teste | O que valida |
|---|---|
| Marcar tarefa como concluída | `check()` + `toBeChecked()` + `toHaveClass(/completed/)` |
| Desmarcar tarefa concluída | `check()` → `uncheck()` + `not.toBeChecked()` |
| Deletar uma tarefa | `click()` no botão de deletar + `toHaveCount(0)` |
| Mensagem vazia após deletar tudo | `toBeVisible()` na mensagem de estado vazio |
| Contador de tarefas atualizado | `toHaveText` com texto dinâmico singular/plural |
| Botão "Limpar concluídas" aparece/some | `not.toBeVisible()` → `toBeVisible()` conforme estado |
| Limpar somente as concluídas | Verifica que a tarefa ativa restante é a correta |

---

### Módulo 4 — Recursos Avançados (`04-avancado.spec.ts`)

Quatro grupos independentes cobrindo filtros, screenshots, soft assertions e locators semânticos.

#### 4.1 — Filtros de tarefas

O `beforeEach` cria 3 tarefas e conclui a última, montando um estado com tarefas ativas *e* concluídas para testar cada filtro de forma isolada.

| Teste | O que valida |
|---|---|
| Filtro "Ativas" | `toHaveCount(2)` + `not.toBeVisible()` na tarefa concluída |
| Filtro "Concluídas" | `toHaveCount(1)` + `toBeVisible()` na tarefa concluída |
| Filtro "Todas" | Volta de outro filtro → `toHaveCount(3)` |
| Filtro sem resultados | Mensagem `empty-filter-message` fica visível |

#### 4.2 — Screenshots

O Playwright permite salvar imagens da página a qualquer momento do teste, útil para inspeção visual e documentação.

```ts
// Screenshot da página inteira
await page.screenshot({ path: 'test-results/screenshot-lista.png', fullPage: true })

// Screenshot de um elemento específico
const container = page.getByTestId('app-container')
await container.screenshot({ path: 'test-results/screenshot-app.png' })
```

As imagens são salvas em `test-results/` (ignorado pelo git).

#### 4.3 — Soft Assertions (`expect.soft`)

Por padrão, quando uma assertion falha o teste para imediatamente. Com `expect.soft()`, o teste **continua executando** e todos os erros são acumulados e exibidos juntos no relatório final.

```ts
// Falha suave — não para o teste
await expect.soft(locator).toHaveCount(2)
await expect.soft(outroLocator).toContainText('2')

// Falha normal — para imediatamente se falhar
await expect(locator).toBeVisible()
```

Ideal para verificar múltiplas condições de uma tela em uma única passagem.

#### 4.4 — Locators Semânticos e Acessibilidade

Boas práticas de acessibilidade (uso de `aria-label` e `role`) permitem que os testes reflitam como o usuário *de fato* interage com a interface — especialmente usuários de leitores de tela.

| API | O que faz |
|---|---|
| `page.getByLabel('texto')` | Localiza input pelo `aria-label` ou `<label>` associado |
| `page.getByRole('group', { name })` | Localiza contêiner semântico pelo `aria-label` |

```ts
// Interage com checkbox pelo aria-label, sem depender de seletor CSS
const checkbox = page.getByLabel('Marcar "Comprar pão" como concluída')
await checkbox.check()

// Navega dentro de um grupo semântico
const grupo = page.getByRole('group', { name: 'Filtros de tarefas' })
await grupo.getByRole('button', { name: 'Ativas' }).click()
```

| Teste | O que valida |
|---|---|
| Operar via aria-label | `getByLabel` para marcar e deletar tarefa |
| Filtros acessíveis por role=group | `getByRole('group')` + `getByRole('button')` aninhado |

---

## Configuração (`playwright.config.ts`)

```ts
export default defineConfig({
  testDir: './tests',       // onde ficam os testes
  fullyParallel: true,      // testes rodam em paralelo
  reporter: [['html'], ['list']],

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',        // grava trace em caso de falha
    screenshot: 'only-on-failure',  // screenshot automático em falha
  },

  projects: [                       // browsers onde os testes rodam
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  ],

  webServer: {                      // sobe o Vite automaticamente
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
```

### Rodando testes em um único browser

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
```

### Rodando um único arquivo de teste

```bash
npx playwright test tests/01-basico.spec.ts
```

### Rodando um teste específico pelo nome

```bash
npx playwright test -g "deve ter o título correto"
```

---

## Referências

- [Documentação oficial do Playwright](https://playwright.dev)
- [Locators](https://playwright.dev/docs/locators)
- [Assertions](https://playwright.dev/docs/test-assertions)
- [Configuração](https://playwright.dev/docs/test-configuration)
- [Relatório HTML](https://playwright.dev/docs/test-reporters#html-reporter)
