import QRCode from 'qrcode'
import { getApiBase } from '../lib/api'
import type { SearchRow } from '../types/search'
import type { EstudianteApi } from '../types/estudiante'

export function estudianteApiToSearchRow(e: EstudianteApi): SearchRow {
  return {
    cedula: e.cedula ?? '',
    nombre: e.nombre ?? '',
    primerApellido: e.primerApellido ?? '',
    segundoApellido: e.segundoApellido ?? '',
    genero: e.genero,
    institucion: e.institucion,
    profesion: e.profesion,
    entidad: e.entidad,
    anioRegistro: e.anioRegistro,
  }
}

/** URL pública que abre la búsqueda por cédula. Corregido para evitar 'undefined.trim()' */
export function buildConstanciaVerificationUrl(cedula: string): string {
  // Verificamos que la cédula exista antes de usar .trim()
  const safeCedula = (cedula || '').trim()
  const trimmed = encodeURIComponent(safeCedula)
  
  const basePath = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')

  // Si no hay cédula, devolvemos una URL base o vacía para evitar enlaces rotos
  if (!safeCedula) return '#'

  if (typeof window === 'undefined') {
    return `${basePath}/cedulas-profesionales/busqueda?cedula=${trimmed}`
  }
  return `${window.location.origin}${basePath}/cedulas-profesionales/busqueda?cedula=${trimmed}`
}

function safePdfFileName(data: SearchRow): string {
  // Aseguramos que los campos existan para el nombre del archivo
  const nombre = data.nombre || 'DOCUMENTO'
  const apellido = data.primerApellido || ''
  const cedula = data.cedula || '000'
  
  const raw = `CONSTANCIA_${nombre}_${apellido}_${cedula}`
  return `${raw.replace(/[^\w\-./]+/g, '_').replace(/_+/g, '_')}.pdf`
}

/** Descarga el PDF generado en Laravel */
export async function downloadConstanciaPdf(data: SearchRow): Promise<void> {
  if (!data?.cedula) throw new Error('Cédula no proporcionada para la descarga')

  const base = getApiBase()
  const url = `${base}/public/constancia-pdf?cedula=${encodeURIComponent(data.cedula.trim())}`
  
  const res = await fetch(url)
  if (!res.ok) {
    let msg = `Error ${res.status}`
    try {
      const j = (await res.json()) as { message?: string }
      if (j?.message) msg = j.message
    } catch { /* ignore */ }
    throw new Error(msg)
  }

  const blob = await res.blob()
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = safePdfFileName(data)
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(href)
}

/** QR de verificación. Si la cédula es inválida, devuelve un QR vacío o un placeholder. */
export async function constanciaQrDataUrl(cedula: string): Promise<string> {
  // Si no hay cédula, evitamos llamar a buildConstanciaVerificationUrl con basura
  if (!cedula) return ''

  try {
    return await QRCode.toDataURL(buildConstanciaVerificationUrl(cedula), {
      width: 180,
      margin: 2,
      color: { dark: '#390b1f', light: '#ffffff' },
    })
  } catch (err) {
    console.error('Error generando QR:', err)
    return ''
  }
}