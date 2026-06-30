import { http } from './http'

export const authApi = {
  register: (email, password, name = '') =>
    http.post('/auth/register', { email, password, name }),

  login: (email, password) =>
    http.post('/auth/login', { email, password }),
}
