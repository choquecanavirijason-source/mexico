import { useEffect, useState } from 'react'
import type { SearchRow } from '../../types/search'
import {
  buildConstanciaVerificationUrl,
  constanciaQrDataUrl,
  downloadConstanciaPdf,
} from '../../utils/constancia'

type ConstanciaPreviewModalProps = {
  open: boolean
  data: SearchRow | null
  onClose: () => void
}

export function ConstanciaPreviewModal({ open, data, onClose }: ConstanciaPreviewModalProps) {
  const [qrSrc, setQrSrc] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [qrError, setQrError] = useState('')
  const [pdfError, setPdfError] = useState('')

  useEffect(() => {
    if (!open || !data) {
      setQrSrc(null)
      setQrError('')
      setPdfError('')
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const src = await constanciaQrDataUrl(data.cedula)
        if (!cancelled) {
          setQrSrc(src)
          setQrError('')
        }
      } catch {
        if (!cancelled) {
          setQrError('No se pudo generar el codigo QR.')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open, data])

  useEffect(() => {
    if (!open) {
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open || !data) {
    return null
  }

  const verifyUrl = buildConstanciaVerificationUrl(data.cedula)

  const onDownload = async () => {
    setPdfError('')
    setDownloading(true)
    try {
      await downloadConstanciaPdf(data)
    } catch {
      setPdfError('No se pudo generar el PDF. Intenta de nuevo.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="modal-backdrop constancia-preview-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-card constancia-preview-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="constancia-preview-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h4 id="constancia-preview-title">Constancia de situacion profesional</h4>
          <button type="button" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </div>
        <div className="modal-body constancia-preview-body">
          <p className="constancia-preview-lead">
            Vista previa de los datos que incluye el PDF. El codigo QR dirige a la busqueda publica por numero de
            cedula.
          </p>

          <div className="constancia-preview-grid">
            <dl className="constancia-preview-dl">
              <div>
                <dt>Cedula</dt>
                <dd>{data.cedula}</dd>
              </div>
              <div>
                <dt>Nombre completo</dt>
                <dd>
                  {data.nombre} {data.primerApellido} {data.segundoApellido}
                </dd>
              </div>
              <div>
                <dt>Genero</dt>
                <dd>{data.genero}</dd>
              </div>
              <div>
                <dt>Institucion</dt>
                <dd>{data.institucion}</dd>
              </div>
              <div>
                <dt>Profesion</dt>
                <dd>{data.profesion}</dd>
              </div>
              <div>
                <dt>Entidad</dt>
                <dd>{data.entidad}</dd>
              </div>
              <div>
                <dt>Anio de registro</dt>
                <dd>{data.anioRegistro}</dd>
              </div>
            </dl>

            <div className="constancia-preview-qr">
              {qrSrc ? (
                <img src={qrSrc} alt="Codigo QR para verificar la cedula en el portal publico" width={160} height={160} />
              ) : qrError ? (
                <p className="constancia-preview-qr-fallback">{qrError}</p>
              ) : (
                <p className="constancia-preview-qr-fallback">Generando QR...</p>
              )}
              <a className="constancia-preview-link" href={verifyUrl} target="_blank" rel="noreferrer">
                Abrir busqueda publica con esta cedula
              </a>
            </div>
          </div>

          {pdfError ? <p className="constancia-preview-error">{pdfError}</p> : null}

          <div className="constancia-preview-actions">
            <button type="button" className="btn secondary" onClick={onClose}>
              Cerrar
            </button>
            <button type="button" className="btn primary" onClick={() => void onDownload()} disabled={downloading}>
              {downloading ? 'Generando...' : 'Descargar PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
