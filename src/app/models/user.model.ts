export interface User {
  id?: number;
  username: string;
  email: string;
  age: number;
  roles?: string[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
  age: number;
}

export interface AuthResponse {
  token: string;
  username: string;
  roles?: string[];  
}