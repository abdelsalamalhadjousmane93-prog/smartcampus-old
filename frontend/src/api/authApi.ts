import { http } from './http'
import type { AuthResponse, RegisterPayload, User } from '../types/api'

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await http.post<AuthResponse>('/auth/login', { email, password })
  return response.data
}

export async function register(payload: RegisterPayload): Promise<User> {
  const response = await http.post<User>('/auth/register', payload)
  return response.data
}

export async function fetchCurrentUser(): Promise<User> {
  const response = await http.get<User>('/auth/me')
  return response.data
}
