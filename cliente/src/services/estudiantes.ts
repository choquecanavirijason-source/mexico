import { apiFetch } from '../lib/api'
import type { EstudianteApi, Paginated } from '../types/estudiante'

function qs(params: Record<string, string | number | undefined>): string {
  const u = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') {
      u.set(k, String(v))
    }
  }
  const s = u.toString()
  return s ? `?${s}` : ''
}

export type PublicEstudiantesParams = {
  page?: number
  search?: string
  seccion?: string
  nombre?: string
  primerApellido?: string
  segundoApellido?: string
  curp?: string
}

export function fetchPublicEstudiantes(params: PublicEstudiantesParams = {}) {
  const { page = 1, ...query } = params
  return apiFetch<Paginated<EstudianteApi>>(
    `/public/estudiantes${qs({ page, ...query })}`,
    { auth: false },
  )
}

export function fetchEstudiantesAutenticados(page = 1, search?: string, seccion?: string) {
  return apiFetch<Paginated<EstudianteApi>>(`/estudiantes${qs({ page, search, seccion })}`)
}

export type EstudiantePayload = {
  cedula: string
  nombre: string
  primerApellido: string
  segundoApellido?: string
  curp?: string
  genero: string
  institucion: string
  profesion: string
  entidad: string
  anioRegistro: string
  seccion?: string
}

export function createEstudiante(body: EstudiantePayload) {
  return apiFetch<EstudianteApi>('/estudiantes', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updateEstudiante(id: number, body: Partial<EstudiantePayload>) {
  return apiFetch<EstudianteApi>(`/estudiantes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteEstudiante(id: number) {
  return apiFetch<{ message: string }>(`/estudiantes/${id}`, { method: 'DELETE' })
}
