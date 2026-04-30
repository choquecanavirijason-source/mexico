export type EstudianteApi = {
  id: number
  cedula: string
  nombre: string
  primerApellido: string
  segundoApellido: string | null
  curp?: string | null
  genero: string
  institucion: string
  profesion: string
  entidad: string
  anioRegistro: string
  seccion?: string | null
  created_at?: string
  updated_at?: string
}

export type Paginated<T> = {
  data: T[]
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    from: number | null
    last_page: number
    path: string
    per_page: number
    to: number | null
    total: number
  }
}

export type LoginResponse = {
  access_token: string
  token_type: string
  user: { id: number; name: string; email: string }
}
