export type User = {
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

export type UsersResponse = {
  users: User[]
  total: number
  skip: number
  limit: number
}

