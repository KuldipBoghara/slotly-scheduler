export interface User {
  id: string;
  name: string;
  email: string;
}

/** What the API returns on register / login / refresh. The refresh token itself stays in an httpOnly cookie. */
export interface AuthSession {
  accessToken: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
}
