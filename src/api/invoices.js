import { http } from './http'

export const invoicesApi = {
  list:         ()              => http.get('/invoice/'),
  save:         (invoice)       => http.post('/invoice/', invoice),
  updateStatus: (id, status)    => http.patch(`/invoice/${id}/status`, { status }),
  delete:       (id)            => http.delete(`/invoice/${id}`),
}
