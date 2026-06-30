import { http } from './http'

export const clientsApi = {
  list:   ()              => http.get('/client/'),
  create: (client)        => http.post('/client/', client),
  update: (id, client)    => http.put(`/client/${id}`, client),
  delete: (id)            => http.delete(`/client/${id}`),
}
