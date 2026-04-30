import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { EstudianteApi } from '../../types/estudiante'
import type { EstudiantePayload } from '../../services/estudiantes'

type EstudianteFormModalProps = {
  open: boolean
  mode: 'create' | 'edit'
  initial: EstudianteApi | null
  submitting: boolean
  serverError: string
  onClose: () => void
  onSubmit: (payload: EstudiantePayload) => Promise<void>
}

type FormState = {
  cedula: string
  nombre: string
  primerApellido: string
  segundoApellido: string
  curp: string
  genero: string
  institucion: string
  profesion: string
  entidad: string
  anioRegistro: string
  seccion: string
}

const emptyForm: FormState = {
  cedula: '',
  nombre: '',
  primerApellido: '',
  segundoApellido: '',
  curp: '',
  genero: '',
  institucion: '',
  profesion: '',
  entidad: '',
  anioRegistro: '',
  seccion: '',
}

function fromEstudiante(row: EstudianteApi | null): FormState {
  if (!row) {
    return { ...emptyForm }
  }
  return {
    cedula: row.cedula,
    nombre: row.nombre,
    primerApellido: row.primerApellido,
    segundoApellido: row.segundoApellido ?? '',
    curp: row.curp ?? '',
    genero: row.genero,
    institucion: row.institucion,
    profesion: row.profesion,
    entidad: row.entidad,
    anioRegistro: row.anioRegistro,
    seccion: row.seccion ?? '',
  }
}

function validate(values: FormState): Record<string, string> {
  const err: Record<string, string> = {}

  const cedula = values.cedula.trim()
  if (!cedula) {
    err.cedula = 'La cedula profesional es obligatoria.'
  } else if (cedula.length < 3) {
    err.cedula = 'La cedula debe tener al menos 3 caracteres.'
  } else if (cedula.length > 64) {
    err.cedula = 'Maximo 64 caracteres.'
  }

  const nombre = values.nombre.trim()
  if (!nombre) {
    err.nombre = 'El nombre es obligatorio.'
  } else if (nombre.length < 2) {
    err.nombre = 'Escribe al menos 2 caracteres.'
  }

  const primerApellido = values.primerApellido.trim()
  if (!primerApellido) {
    err.primerApellido = 'El primer apellido es obligatorio.'
  } else if (primerApellido.length < 2) {
    err.primerApellido = 'Escribe al menos 2 caracteres.'
  }

  const segundo = values.segundoApellido.trim()
  if (segundo.length > 120) {
    err.segundoApellido = 'Maximo 120 caracteres.'
  }

  const curp = values.curp.trim().toUpperCase()
  if (curp.length > 32) {
    err.curp = 'Maximo 32 caracteres.'
  }

  if (!values.genero.trim()) {
    err.genero = 'Selecciona una opcion de genero.'
  }

  const institucion = values.institucion.trim()
  if (!institucion) {
    err.institucion = 'La institucion es obligatoria.'
  } else if (institucion.length < 2) {
    err.institucion = 'Escribe al menos 2 caracteres.'
  }

  const profesion = values.profesion.trim()
  if (!profesion) {
    err.profesion = 'La profesion o titulo es obligatorio.'
  } else if (profesion.length < 2) {
    err.profesion = 'Escribe al menos 2 caracteres.'
  }

  const entidad = values.entidad.trim()
  if (!entidad) {
    err.entidad = 'La entidad federativa es obligatoria.'
  } else if (entidad.length < 2) {
    err.entidad = 'Escribe al menos 2 caracteres.'
  }

  const anio = values.anioRegistro.trim()
  if (!anio) {
    err.anioRegistro = 'El anio de registro es obligatorio.'
  } else if (!/^\d{4}$/.test(anio)) {
    err.anioRegistro = 'Usa un anio valido de 4 digitos (ej. 2024).'
  } else {
    const y = Number(anio)
    const current = new Date().getFullYear()
    if (y < 1950 || y > current + 1) {
      err.anioRegistro = `El anio debe estar entre 1950 y ${current + 1}.`
    }
  }

  if (values.seccion.trim().length > 255) {
    err.seccion = 'Maximo 255 caracteres.'
  }

  return err
}

function toPayload(values: FormState): EstudiantePayload {
  return {
    cedula: values.cedula.trim(),
    nombre: values.nombre.trim(),
    primerApellido: values.primerApellido.trim(),
    segundoApellido: values.segundoApellido.trim() || undefined,
    curp: values.curp.trim() ? values.curp.trim().toUpperCase() : undefined,
    genero: values.genero.trim(),
    institucion: values.institucion.trim(),
    profesion: values.profesion.trim(),
    entidad: values.entidad.trim(),
    anioRegistro: values.anioRegistro.trim(),
    seccion: values.seccion.trim() || undefined,
  }
}

export function EstudianteFormModal({
  open,
  mode,
  initial,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: EstudianteFormModalProps) {
  const titleId = useId()
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const [values, setValues] = useState<FormState>(emptyForm)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) {
      return
    }
    setValues(fromEstudiante(initial))
    setFieldErrors({})
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 50)
    return () => window.clearTimeout(t)
  }, [open, initial])

  useEffect(() => {
    if (!open) {
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, submitting, onClose])

  if (!open) {
    return null
  }

  const setField = (key: keyof FormState, v: string) => {
    setValues((prev) => ({ ...prev, [key]: v }))
    setFieldErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(values)
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) {
      return
    }
    await onSubmit(toPayload(values))
  }

  const errClass = (key: string) => (fieldErrors[key] ? 'panel-field__input panel-field__input--error' : 'panel-field__input')

  return (
    <div
      className="panel-modal-backdrop"
      role="presentation"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget && !submitting) {
          onClose()
        }
      }}
    >
      <div
        className="panel-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="panel-modal-header">
          <h2 id={titleId} className="panel-modal-title">
            {mode === 'edit' ? 'Editar estudiante' : 'Registrar estudiante'}
          </h2>
          <button
            type="button"
            className="panel-modal-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        <div className="panel-modal-body">
          {serverError ? (
            <div className="panel-modal-alert" role="alert">
              {serverError}
            </div>
          ) : null}

          <form className="estudiante-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
            <fieldset className="estudiante-form__section" disabled={submitting}>
              <legend className="estudiante-form__legend">Identificacion</legend>
              <p className="estudiante-form__hint">Datos unicos del registro profesional.</p>

              <div className="panel-field">
                <label className="panel-field__label" htmlFor="ef-cedula">
                  Cedula profesional <span className="req">*</span>
                </label>
                <input
                  ref={mode === 'create' ? firstFieldRef : undefined}
                  id="ef-cedula"
                  className={errClass('cedula')}
                  value={values.cedula}
                  onChange={(ev) => setField('cedula', ev.target.value)}
                  readOnly={mode === 'edit'}
                  autoComplete="off"
                  aria-invalid={!!fieldErrors.cedula}
                  aria-describedby={fieldErrors.cedula ? 'ef-cedula-err' : undefined}
                />
                {fieldErrors.cedula ? (
                  <span id="ef-cedula-err" className="panel-field__error">
                    {fieldErrors.cedula}
                  </span>
                ) : null}
                {mode === 'edit' ? (
                  <span className="panel-field__hint">La cedula no se puede modificar.</span>
                ) : null}
              </div>
            </fieldset>

            <fieldset className="estudiante-form__section" disabled={submitting}>
              <legend className="estudiante-form__legend">Datos personales</legend>

              <div className="estudiante-form__grid">
                <div className="panel-field">
                  <label className="panel-field__label" htmlFor="ef-nombre">
                    Nombre <span className="req">*</span>
                  </label>
                  <input
                    ref={mode === 'edit' ? firstFieldRef : undefined}
                    id="ef-nombre"
                    className={errClass('nombre')}
                    value={values.nombre}
                    onChange={(ev) => setField('nombre', ev.target.value)}
                    autoComplete="given-name"
                    aria-invalid={!!fieldErrors.nombre}
                    aria-describedby={fieldErrors.nombre ? 'ef-nombre-err' : undefined}
                  />
                  {fieldErrors.nombre ? (
                    <span id="ef-nombre-err" className="panel-field__error">
                      {fieldErrors.nombre}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field">
                  <label className="panel-field__label" htmlFor="ef-pa">
                    Primer apellido <span className="req">*</span>
                  </label>
                  <input
                    id="ef-pa"
                    className={errClass('primerApellido')}
                    value={values.primerApellido}
                    onChange={(ev) => setField('primerApellido', ev.target.value)}
                    autoComplete="family-name"
                    aria-invalid={!!fieldErrors.primerApellido}
                    aria-describedby={fieldErrors.primerApellido ? 'ef-pa-err' : undefined}
                  />
                  {fieldErrors.primerApellido ? (
                    <span id="ef-pa-err" className="panel-field__error">
                      {fieldErrors.primerApellido}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field">
                  <label className="panel-field__label" htmlFor="ef-sa">
                    Segundo apellido
                  </label>
                  <input
                    id="ef-sa"
                    className={errClass('segundoApellido')}
                    value={values.segundoApellido}
                    onChange={(ev) => setField('segundoApellido', ev.target.value)}
                    autoComplete="off"
                    aria-invalid={!!fieldErrors.segundoApellido}
                    aria-describedby={fieldErrors.segundoApellido ? 'ef-sa-err' : undefined}
                  />
                  {fieldErrors.segundoApellido ? (
                    <span id="ef-sa-err" className="panel-field__error">
                      {fieldErrors.segundoApellido}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field">
                  <label className="panel-field__label" htmlFor="ef-curp">
                    CURP
                  </label>
                  <input
                    id="ef-curp"
                    className={errClass('curp')}
                    value={values.curp}
                    onChange={(ev) => setField('curp', ev.target.value.toUpperCase())}
                    autoComplete="off"
                    maxLength={32}
                    aria-invalid={!!fieldErrors.curp}
                    aria-describedby={fieldErrors.curp ? 'ef-curp-err' : undefined}
                  />
                  {fieldErrors.curp ? (
                    <span id="ef-curp-err" className="panel-field__error">
                      {fieldErrors.curp}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field">
                  <label className="panel-field__label" htmlFor="ef-genero">
                    Genero <span className="req">*</span>
                  </label>
                  <select
                    id="ef-genero"
                    className={errClass('genero')}
                    value={values.genero}
                    onChange={(ev) => setField('genero', ev.target.value)}
                    aria-invalid={!!fieldErrors.genero}
                    aria-describedby={fieldErrors.genero ? 'ef-genero-err' : undefined}
                  >
                    <option value="">Selecciona</option>
                    <option value="FEMENINO">Femenino</option>
                    <option value="MASCULINO">Masculino</option>
                    <option value="OTRO">Otro</option>
                  </select>
                  {fieldErrors.genero ? (
                    <span id="ef-genero-err" className="panel-field__error">
                      {fieldErrors.genero}
                    </span>
                  ) : null}
                </div>
              </div>
            </fieldset>

            <fieldset className="estudiante-form__section" disabled={submitting}>
              <legend className="estudiante-form__legend">Formacion e institucion</legend>

              <div className="estudiante-form__grid">
                <div className="panel-field panel-field--wide">
                  <label className="panel-field__label" htmlFor="ef-inst">
                    Institucion <span className="req">*</span>
                  </label>
                  <input
                    id="ef-inst"
                    className={errClass('institucion')}
                    value={values.institucion}
                    onChange={(ev) => setField('institucion', ev.target.value)}
                    aria-invalid={!!fieldErrors.institucion}
                    aria-describedby={fieldErrors.institucion ? 'ef-inst-err' : undefined}
                  />
                  {fieldErrors.institucion ? (
                    <span id="ef-inst-err" className="panel-field__error">
                      {fieldErrors.institucion}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field panel-field--wide">
                  <label className="panel-field__label" htmlFor="ef-prof">
                    Profesion / titulo <span className="req">*</span>
                  </label>
                  <input
                    id="ef-prof"
                    className={errClass('profesion')}
                    value={values.profesion}
                    onChange={(ev) => setField('profesion', ev.target.value)}
                    aria-invalid={!!fieldErrors.profesion}
                    aria-describedby={fieldErrors.profesion ? 'ef-prof-err' : undefined}
                  />
                  {fieldErrors.profesion ? (
                    <span id="ef-prof-err" className="panel-field__error">
                      {fieldErrors.profesion}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field">
                  <label className="panel-field__label" htmlFor="ef-ent">
                    Entidad federativa <span className="req">*</span>
                  </label>
                  <input
                    id="ef-ent"
                    className={errClass('entidad')}
                    value={values.entidad}
                    onChange={(ev) => setField('entidad', ev.target.value)}
                    aria-invalid={!!fieldErrors.entidad}
                    aria-describedby={fieldErrors.entidad ? 'ef-ent-err' : undefined}
                  />
                  {fieldErrors.entidad ? (
                    <span id="ef-ent-err" className="panel-field__error">
                      {fieldErrors.entidad}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field">
                  <label className="panel-field__label" htmlFor="ef-anio">
                    Anio de registro <span className="req">*</span>
                  </label>
                  <input
                    id="ef-anio"
                    className={errClass('anioRegistro')}
                    value={values.anioRegistro}
                    onChange={(ev) => setField('anioRegistro', ev.target.value)}
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="Ej. 2024"
                    aria-invalid={!!fieldErrors.anioRegistro}
                    aria-describedby={fieldErrors.anioRegistro ? 'ef-anio-err' : undefined}
                  />
                  {fieldErrors.anioRegistro ? (
                    <span id="ef-anio-err" className="panel-field__error">
                      {fieldErrors.anioRegistro}
                    </span>
                  ) : null}
                </div>

                <div className="panel-field panel-field--wide">
                  <label className="panel-field__label" htmlFor="ef-sec">
                    Seccion
                  </label>
                  <input
                    id="ef-sec"
                    className={errClass('seccion')}
                    value={values.seccion}
                    onChange={(ev) => setField('seccion', ev.target.value)}
                    maxLength={255}
                    aria-invalid={!!fieldErrors.seccion}
                    aria-describedby={fieldErrors.seccion ? 'ef-sec-err' : undefined}
                  />
                  {fieldErrors.seccion ? (
                    <span id="ef-sec-err" className="panel-field__error">
                      {fieldErrors.seccion}
                    </span>
                  ) : null}
                </div>
              </div>
            </fieldset>

            <div className="panel-modal-footer">
              <button type="button" className="btn secondary" onClick={onClose} disabled={submitting}>
                Cancelar
              </button>
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? 'Guardando...' : mode === 'edit' ? 'Guardar cambios' : 'Registrar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
