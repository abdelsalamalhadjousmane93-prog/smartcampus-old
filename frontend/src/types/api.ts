export type Role = 'STUDENT' | 'STAFF' | 'ADMIN'

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  role: Role
  active: boolean
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  /** Token lifetime in seconds. */
  expiresIn: number
  user: User
}

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface FieldViolation {
  field: string
  message: string
}

/** Error format returned by the backend for every failure. */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fieldErrors: FieldViolation[]
}
