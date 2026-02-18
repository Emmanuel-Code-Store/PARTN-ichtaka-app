export interface SignUpResponse {
  id: number;
  pseudonym: string;
  challenge: string;
}

export interface LoginResponse {
  pseudonym: string;
  token: string;
}

export interface VerifyResponse {
  user_id: number;
  pseudonym: string;
  token: string;
}

export interface CheckUsernameResponse {
  is_available: boolean;
}
