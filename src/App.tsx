import './App.css'

type User = {
  id: number
  firstName: string
  lastName: string
  email: string
  image: string
  age: number
  phone: string
  company?: {
    name: string
    title: string
  }
  address?: {
    city: string
    country: string
  }
}

type UsersResponse = {
  users: User[]
  total: number
  skip: number
  limit: number
}

import { useEffect, useState } from 'react'

const PAGE_SIZE = 10

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  useEffect(() => {
    const controller = new AbortController()

    async function fetchUsers() {
      try {
        setLoading(true)
        setError(null)

        const skip = (page - 1) * PAGE_SIZE
        const baseUrl = search.trim()
          ? `https://dummyjson.com/users/search?q=${encodeURIComponent(search.trim())}`
          : 'https://dummyjson.com/users'

        const url = `${baseUrl}?limit=${PAGE_SIZE}&skip=${skip}`

        const response = await fetch(url, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Ошибка загрузки: ${response.status}`)
        }

        const data: UsersResponse = await response.json()
        setUsers(data.users)
        setTotal(data.total)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
        setError('Не удалось загрузить пользователей. Попробуйте ещё раз.')
      } finally {
        setLoading(false)
      }
    }

    void fetchUsers()

    return () => controller.abort()
  }, [page, search])

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value)
    setPage(1)
  }

  const handlePrevPage = () => {
    setPage((prev) => Math.max(1, prev - 1))
  }

  const handleNextPage = () => {
    setPage((prev) => Math.min(totalPages, prev + 1))
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1 className="app-title">Каталог пользователей</h1>
          <p className="app-subtitle">
            Данные с публичного API `dummyjson.com`
          </p>
        </div>
        <div className="search-wrapper">
          <label htmlFor="search" className="search-label">
            Поиск по имени
          </label>
          <input
            id="search"
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Например, Emily"
            className="search-input"
          />
        </div>
      </header>

      <main>
        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="state-message">Загрузка пользователей…</div>
        ) : users.length === 0 ? (
          <div className="state-message">
            Пользователи не найдены. Попробуйте изменить запрос.
          </div>
        ) : (
          <section className="users-grid" aria-label="Список пользователей">
            {users.map((user) => (
              <article key={user.id} className="user-card">
                <img
                  src={user.image}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="user-avatar"
                />
                <div className="user-info">
                  <h2 className="user-name">
                    {user.firstName} {user.lastName}
                  </h2>
                  <p className="user-email">{user.email}</p>
                  <div className="user-meta">
                    {user.company?.name && (
                      <span className="user-chip">{user.company.name}</span>
                    )}
                    {user.address?.city && (
                      <span className="user-chip">
                        {user.address.city}
                        {user.address?.country ? `, ${user.address.country}` : ''}
                      </span>
                    )}
                  </div>
                  <div className="user-extra">
                    <span>Возраст: {user.age}</span>
                    <span>Телефон: {user.phone}</span>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      <footer className="pagination-footer">
        <div className="pagination-info">
          <span>
            Страница {page} из {totalPages}
          </span>
          <span>
            Всего пользователей: {total}
          </span>
        </div>
        <div className="pagination-controls">
          <button
            type="button"
            onClick={handlePrevPage}
            disabled={page === 1 || loading}
          >
            Назад
          </button>
          <button
            type="button"
            onClick={handleNextPage}
            disabled={page === totalPages || loading}
          >
            Вперёд
          </button>
        </div>
      </footer>
    </div>
  )
}

export default App
