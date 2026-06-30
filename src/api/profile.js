import { http } from './http'

export const profileApi = {
  get:    ()        => http.get('/user/me'),
  update: (profile) => http.put('/user/me', profile),
}
