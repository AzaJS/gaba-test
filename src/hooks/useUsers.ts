import { useEffect, useState } from 'react'
import type { User, UsersResponse } from '../types/user'
import {
  USERS_ENDPOINT,
  USERS_PAGE_SIZE,
  USERS_SEARCH_ENDPOINT,
} from '../constants/api'

type UseUsersArgs = {
  search: string
  page: number
}

type UseUsersResult = {
  users: User[]
  total: number
  loading: boolean
  error: string | null
  isSearching: boolean
  totalPages: number
}

export function useUsers({ search, page }: UseUsersArgs): UseUsersResult {
  const [users, setUsers] = useState<User[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isSearching = search.trim().length > 0
  const totalPages = isSearching ? 1 : Math.max(1, Math.ceil(total / USERS_PAGE_SIZE))

  useEffect(() => {
    const controller = new AbortController()

    async function fetchUsers() {
      try {
        setLoading(true)
        setError(null)

        const skip = (page - 1) * USERS_PAGE_SIZE
        let url: string

        if (isSearching) {
          url = `${USERS_SEARCH_ENDPOINT}?q=${encodeURIComponent(search.trim())}`
        } else {
          url = `${USERS_ENDPOINT}?limit=${USERS_PAGE_SIZE}&skip=${skip}`
        }

        const response = await fetch(url, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Ошибка загрузки: ${response.status}`)
        }

        const data: UsersResponse = await response.json()
        setUsers(data.users)
        setTotal(isSearching ? data.users.length : data.total)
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
  }, [isSearching, page, search])

  return { users, total, loading, error, isSearching, totalPages }
}

