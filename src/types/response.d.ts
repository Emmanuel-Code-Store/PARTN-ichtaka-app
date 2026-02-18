export interface SignUpResponse {
  id: number;
  pseudonym: string;
  challenge: string;
}

export interface LoginResponse {
  pseudonym: string;
  challenge: string;
}

export interface VerifyResponse {
  user_id: number;
  pseudonym: string;
  access_token: string;
  refresh_token: string;
}

export interface CheckUsernameResponse {
  is_available: boolean;
}
