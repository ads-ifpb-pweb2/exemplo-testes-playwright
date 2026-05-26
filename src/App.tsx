import { useState } from 'react'
import './App.css'

type Filter = 'all' | 'active' | 'completed'

interface Todo {
  id: number
  text: string
  completed: boolean
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [inputValue, setInputValue] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const addTodo = () => {
    const text = inputValue.trim()
    if (!text) return
    setTodos([...todos, { id: Date.now(), text, completed: false }])
    setInputValue('')
  }

  const toggleTodo = (id: number) => {
    setTodos(todos.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(t => t.id !== id))
  }

  const clearCompleted = () => {
    setTodos(todos.filter(t => !t.completed))
  }

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center px-4 py-10">
      <div data-testid="app-container" className="w-full max-w-lg">

        <h1 className="text-3xl font-bold text-center text-slate-800 mb-6 tracking-tight">
          Lista de Tarefas
        </h1>

        {/* Campo de entrada */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            data-testid="todo-input"
            placeholder="O que precisa ser feito?"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-sm outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            data-testid="add-button"
            onClick={addTodo}
            disabled={!inputValue.trim()}
            className="px-5 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 active:scale-95 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all"
          >
            Adicionar
          </button>
        </div>

        {/* Filtros */}
        {todos.length > 0 && (
          <div
            className="flex gap-2 justify-center mb-4"
            role="group"
            aria-label="Filtros de tarefas"
          >
            {(['all', 'active', 'completed'] as Filter[]).map(f => {
              const labels: Record<Filter, string> = {
                all: 'Todas',
                active: 'Ativas',
                completed: 'Concluídas',
              }
              const testIds: Record<Filter, string> = {
                all: 'filter-all',
                active: 'filter-active',
                completed: 'filter-completed',
              }
              return (
                <button
                  key={f}
                  data-testid={testIds[f]}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-full border-2 transition-colors ${
                    filter === f
                      ? 'active bg-indigo-600 border-indigo-600 text-white'
                      : 'border-indigo-600 text-indigo-600 hover:bg-indigo-600 hover:text-white'
                  }`}
                >
                  {labels[f]}
                </button>
              )
            })}
          </div>
        )}

        {/* Lista de tarefas */}
        <ul data-testid="todo-list" className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {filteredTodos.map(todo => (
            <li
              key={todo.id}
              data-testid="todo-item"
              className={`flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors ${
                todo.completed ? 'completed' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                aria-label={`Marcar "${todo.text}" como concluída`}
                className="w-4.5 h-4.5 accent-indigo-600 cursor-pointer flex-shrink-0"
              />
              <span
                data-testid="todo-text"
                className={`flex-1 text-sm ${
                  todo.completed ? 'line-through text-slate-400' : 'text-slate-700'
                }`}
              >
                {todo.text}
              </span>
              <button
                data-testid="delete-button"
                onClick={() => deleteTodo(todo.id)}
                aria-label={`Deletar "${todo.text}"`}
                className="px-2 py-1 text-xs text-slate-300 rounded hover:bg-red-50 hover:text-red-500 transition-colors"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>

        {/* Mensagem filtro vazio */}
        {filteredTodos.length === 0 && todos.length > 0 && (
          <p
            data-testid="empty-filter-message"
            className="text-center text-slate-400 text-sm py-8 bg-white rounded-2xl shadow-sm"
          >
            Nenhuma tarefa nesta categoria.
          </p>
        )}

        {/* Mensagem lista vazia */}
        {todos.length === 0 && (
          <p
            data-testid="empty-message"
            className="text-center text-slate-400 text-sm py-8 bg-white rounded-2xl shadow-sm"
          >
            Nenhuma tarefa adicionada ainda.
          </p>
        )}

        {/* Rodapé */}
        {todos.length > 0 && (
          <div
            data-testid="footer"
            className="flex items-center justify-between mt-3 px-1 text-xs text-slate-400"
          >
            <span data-testid="active-count">
              {activeCount} {activeCount === 1 ? 'tarefa restante' : 'tarefas restantes'}
            </span>
            {completedCount > 0 && (
              <button
                data-testid="clear-completed"
                onClick={clearCompleted}
                className="px-3 py-1 border border-slate-200 rounded-md hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                Limpar concluídas ({completedCount})
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  )
}

export default App
