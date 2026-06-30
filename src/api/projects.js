import { http } from './http'

export const projectsApi = {
  list:   ()               => http.get('/project/'),
  create: (project)        => http.post('/project/', project),
  update: (id, project)    => http.put(`/project/${id}`, project),
  delete: (id)             => http.delete(`/project/${id}`),
}
