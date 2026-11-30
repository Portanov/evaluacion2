export interface User {
  id: string;
  name: string;
  lastname: string;
  email: string;
  created_at?: string;
}

export interface AuthResponse {
  token: string;
}

export interface ApiError {
  message?: string;
  error?: string;
}
