import './App.css'
import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { SiteNav } from './components/layout/SiteNav'
import { HeroSection } from './components/layout/HeroSection'
import { Footer } from './components/layout/Footer'
import { SearchSection } from './components/search/SearchSection'
import { ConstanciaPreviewModal } from './components/search/ConstanciaPreviewModal'
import { useSearch } from './hooks/useSearch'
import logoBlanco from './assets/images/logo_blanco.svg'
import { ApiError, getStoredToken } from './lib/api'
import { login, logout } from './services/auth'
import {
  createEstudiante,
  deleteEstudiante,
  fetchEstudiantesAutenticados,
  updateEstudiante,
  type EstudiantePayload,
} from './services/estudiantes'
import { EstudianteFormModal } from './components/panel/EstudianteFormModal'
import type { EstudianteApi } from './types/estudiante'
import type { SearchRow } from './types/search'
import { downloadConstanciaPdf, estudianteApiToSearchRow } from './utils/constancia'

type InfoPageProps = {
  title: string
  breadcrumb: string
  paragraphs: string[]
}

function InfoPage({ title, breadcrumb, paragraphs }: InfoPageProps) {
  return (
    <section className="content">
      <div className="container">
        <div className="breadcrumb">
          <span className="home">Inicio</span>
          <span className="chevron">/</span>
          <span className="current">{breadcrumb}</span>
        </div>

        <h2>{title}</h2>
        <div className="rule"></div>

        <div className="info-copy">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  )
}

function SearchPage() {
  const search = useSearch()
  const [searchParams] = useSearchParams()
  const cedulaFromUrl = searchParams.get('cedula') ?? ''

  useEffect(() => {
    if (cedulaFromUrl.trim()) {
      search.applyCedulaFromUrl(cedulaFromUrl)
    }
  }, [cedulaFromUrl, search.applyCedulaFromUrl])

  const handleDownloadConstancia = async (row: SearchRow) => {
    try {
      await downloadConstanciaPdf(row)
    } catch {
      window.alert('No se pudo generar el PDF. Intenta de nuevo.')
    }
  }

  return (
    <>
      <SearchSection
        activeTab={search.activeTab}
        setActiveTab={search.setActiveTab}
        nombre={search.nombre}
        setNombre={search.setNombre}
        primerApellido={search.primerApellido}
        setPrimerApellido={search.setPrimerApellido}
        segundoApellido={search.segundoApellido}
        setSegundoApellido={search.setSegundoApellido}
        curp={search.curp}
        setCurp={search.setCurp}
        numeroCedula={search.numeroCedula}
        setNumeroCedula={search.setNumeroCedula}
        onSearch={search.runSearch}
        onClear={search.clearSearch}
        mostrarResultados={search.mostrarResultados}
        currentRows={search.currentRows}
        currentPage={search.currentPage}
        totalPages={search.totalPages}
        pageNumbers={search.pageNumbers}
        onPageChange={search.setCurrentPage}
        onPrevPage={() =>
          search.setCurrentPage((p: number) => Math.max(1, p - 1))
        }
        onNextPage={() =>
          search.setCurrentPage((p: number) => Math.min(search.totalPages, p + 1))
        }
        onDownloadConstancia={(row) => void handleDownloadConstancia(row)}
        isLoading={search.isLoading}
        listError={search.listError}
        allCount={search.allCount}
      />
    </>
  )
}

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Ingresa correo y contrasena.')
      return
    }
    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate('/panel-estudiantes', { replace: true })
    } catch (e) {
      if (e instanceof ApiError) {
        const fromFields = e.body?.errors && Object.values(e.body.errors).flat().join(' ')
        setError(fromFields || e.message || 'No se pudo iniciar sesion.')
      } else {
        setError('No se pudo iniciar sesion. Verifica la API y tu conexion.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="login-wrap">
      <div className="container login-wrap__inner">
        <div className="login-card">
          <div className="login-card__brand-panel" aria-hidden="true">
            <img src={logoBlanco} alt="" />
            <p className="login-card__panel-title">Registro Nacional de Profesionistas</p>
            <p className="login-card__panel-copy">
              Plataforma institucional de acceso temporal para consulta y gestion.
            </p>
          </div>

          <div className="login-card__body">
            <span className="login-kicker">Acceso Seguro</span>
            <h2>Iniciar sesion</h2>
            <p className="login-card__subtitle">
              Usa el correo registrado y tu contrasena (API Laravel / sanctum).
            </p>

            <form className="login-form" onSubmit={onSubmit}>
              <label>
                Correo electronico
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="correo@ejemplo.com"
                  autoComplete="username"
                  disabled={loading}
                />
              </label>

              <label>
                Contrasena
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Ingresa tu contrasena"
                  autoComplete="current-password"
                  disabled={loading}
                />
              </label>

              {error ? <p className="login-message">{error}</p> : null}

              <button className="login-btn" type="submit" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>

          </div>
        </div>
      </div>
    </section>
  )
}

function RequireAuth({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const token = getStoredToken()

  useEffect(() => {
    if (!getStoredToken()) {
      navigate('/login', { replace: true })
    }
  }, [navigate])

  if (!token) {
    return (
      <section className="login-wrap">
        <div className="container login-wrap__inner">
          <p className="login-message">Redirigiendo al inicio de sesion...</p>
        </div>
      </section>
    )
  }

  return children
}

function StudentPanelPage() {
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRow, setEditingRow] = useState<EstudianteApi | null>(null)

  const [rows, setRows] = useState<EstudianteApi[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [filterInput, setFilterInput] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [listLoading, setListLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [constanciaPreviewOpen, setConstanciaPreviewOpen] = useState(false)
  const [constanciaPreviewRow, setConstanciaPreviewRow] = useState<SearchRow | null>(null)

  const loadList = useCallback(async () => {
    setListLoading(true)
    setListError('')
    try {
      const res = await fetchEstudiantesAutenticados(
        currentPage,
        appliedSearch.trim() || undefined,
      )
      setRows(res.data)
      setLastPage(Math.max(1, res.meta.last_page))
      setTotal(res.meta.total)
    } catch (e) {
      setListError(e instanceof Error ? e.message : 'No se pudo cargar la lista.')
      setRows([])
    } finally {
      setListLoading(false)
    }
  }, [currentPage, appliedSearch])

  useEffect(() => {
    void loadList()
  }, [loadList])

  const openCreateModal = () => {
    setEditingRow(null)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (row: EstudianteApi) => {
    setEditingRow(row)
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (submitting) {
      return
    }
    setModalOpen(false)
    setEditingRow(null)
    setFormError('')
  }

  const handleModalSave = async (payload: EstudiantePayload) => {
    setFormError('')
    setSubmitting(true)
    try {
      const saved = editingRow
        ? await updateEstudiante(editingRow.id, payload)
        : await createEstudiante(payload)
      setModalOpen(false)
      setEditingRow(null)
      await loadList()
      setConstanciaPreviewRow(estudianteApiToSearchRow(saved))
      setConstanciaPreviewOpen(true)
    } catch (e) {
      if (e instanceof ApiError) {
        const fromFields = e.body?.errors && Object.values(e.body.errors).flat().join(' ')
        setFormError(fromFields || e.message)
      } else {
        setFormError('Error al guardar el estudiante.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const onDelete = async (id: number) => {
    const confirmed = window.confirm('Estas seguro de eliminar este estudiante?')
    if (!confirmed) {
      return
    }
    try {
      await deleteEstudiante(id)
      if (editingRow?.id === id) {
        setModalOpen(false)
        setEditingRow(null)
        setFormError('')
      }
      if (rows.length <= 1 && currentPage > 1) {
        setCurrentPage((p) => Math.max(1, p - 1))
      } else {
        await loadList()
      }
    } catch (e) {
      window.alert(e instanceof Error ? e.message : 'No se pudo eliminar.')
    }
  }

  const onLogout = async () => {
    try {
      await logout()
    } catch {
      /* token cleared in service */
    }
    navigate('/login', { replace: true })
  }

  const windowSize = 7
  const pageStart = Math.max(1, Math.min(currentPage - Math.floor(windowSize / 2), lastPage - windowSize + 1))
  const pageEnd = Math.min(lastPage, Math.max(windowSize, pageStart + windowSize - 1))
  const pageNumbers = Array.from({ length: Math.max(0, pageEnd - pageStart + 1) }, (_, i) => pageStart + i)

  return (
    <section className="student-panel">
      <div className="container student-panel__inner">
        <header className="student-panel__header">
          <img src={logoBlanco} alt="Gobierno de Mexico" />
          <div className="student-panel__header-text">
            <h1>Panel de Estudiantes</h1>
            <p>Gestiona registros alineados al modelo de la API (cedula, nombre, profesion, etc.).</p>
          </div>
          <button type="button" className="btn secondary student-panel__logout" onClick={() => void onLogout()}>
            Cerrar sesion
          </button>
        </header>

        <EstudianteFormModal
          open={modalOpen}
          mode={editingRow ? 'edit' : 'create'}
          initial={editingRow}
          submitting={submitting}
          serverError={formError}
          onClose={closeModal}
          onSubmit={(payload) => handleModalSave(payload)}
        />

        <ConstanciaPreviewModal
          open={constanciaPreviewOpen}
          data={constanciaPreviewRow}
          onClose={() => {
            setConstanciaPreviewOpen(false)
            setConstanciaPreviewRow(null)
          }}
        />

        <section className="student-panel__card student-panel__card--table">
          <div className="student-panel__toolbar">
            <h2>Estudiantes registrados</h2>
            <div className="student-panel__toolbar-actions">
              <button type="button" className="btn primary" onClick={openCreateModal}>
                Agregar estudiante
              </button>
            </div>
            <div className="student-panel__filter">
              <input
                type="search"
                value={filterInput}
                onChange={(e) => setFilterInput(e.target.value)}
                placeholder="Buscar por nombre, cedula, profesion..."
                aria-label="Filtro de busqueda"
              />
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  setAppliedSearch(filterInput.trim())
                  setCurrentPage(1)
                }}
              >
                Buscar
              </button>
            </div>
          </div>
          {listError ? <p className="student-panel__error">{listError}</p> : null}
          {listLoading ? <p className="student-panel__muted">Cargando...</p> : null}
          <div className="student-panel__table-wrap student-panel__table-scroll">
            <table className="student-panel__table student-panel__table--dense student-panel__table--striped">
              <thead>
                <tr>
                  <th>Cedula</th>
                  <th>Nombre</th>
                  <th>Apellidos</th>
                  <th>Genero</th>
                  <th>Institucion</th>
                  <th>Profesion</th>
                  <th>Entidad</th>
                  <th>Anio</th>
                  <th>Seccion</th>
                  <th>Constancia</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {!listLoading && rows.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="student-panel__empty">
                      No hay estudiantes. Usa &quot;Agregar estudiante&quot; o ajusta el filtro.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id}>
                      <td>{row.cedula}</td>
                      <td>{row.nombre}</td>
                      <td>
                        {row.primerApellido} {row.segundoApellido ?? ''}
                      </td>
                      <td>{row.genero}</td>
                      <td>{row.institucion}</td>
                      <td>{row.profesion}</td>
                      <td>{row.entidad}</td>
                      <td>{row.anioRegistro}</td>
                      <td>{row.seccion ?? '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn secondary student-panel__constancia-btn"
                          onClick={() => {
                            setConstanciaPreviewRow(estudianteApiToSearchRow(row))
                            setConstanciaPreviewOpen(true)
                          }}
                        >
                          Ver
                        </button>
                      </td>
                      <td>
                        <div className="student-panel__table-actions">
                          <button className="btn secondary" type="button" onClick={() => openEditModal(row)}>
                            Editar
                          </button>
                          <button
                            className="btn student-panel__delete-btn"
                            type="button"
                            onClick={() => void onDelete(row.id)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {total > 0 ? (
            <div className="student-panel__pagination" aria-label="Paginacion">
              <span className="student-panel__muted">
                Total: {total} · Pagina {currentPage} de {lastPage}
              </span>
              <div className="student-panel__pagination-btns">
                <button
                  type="button"
                  className="btn secondary"
                  disabled={currentPage <= 1 || listLoading}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Anterior
                </button>
                {pageNumbers.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`btn secondary ${p === currentPage ? 'student-panel__page--active' : ''}`}
                    disabled={listLoading}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  className="btn secondary"
                  disabled={currentPage >= lastPage || listLoading}
                  onClick={() => setCurrentPage((p) => Math.min(lastPage, p + 1))}
                >
                  Siguiente
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </section>
  )
}

function App() {
  const location = useLocation()
  const isStandalonePage = location.pathname === '/login' || location.pathname === '/panel-estudiantes'

  if (isStandalonePage) {
    return (
      <div className="page">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/panel-estudiantes"
            element={
              <RequireAuth>
                <StudentPanelPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    )
  }

  return (
    <div className="page">
      <SiteNav sticky />
      <HeroSection />

      <Routes>
        <Route path="/" element={<Navigate to="/bienvenida" replace />} />
        <Route
          path="/bienvenida"
          element={
            <InfoPage
              title="Bienvenida"
              breadcrumb="Bienvenida"
              paragraphs={[
                'El Registro Nacional de Profesionistas, administrado por la Direccion General de Profesiones (DGP) de la Secretaria de Educacion Publica (SEP), es de acceso publico y permite consultar informacion de cedulas profesionales de forma oficial.',
                'Su proposito es facilitar la busqueda de profesionistas que cuentan con titulo registrado y cedula profesional con efectos de patente.',
                'La informacion publicada en este sitio se realiza con estricto apego a la Politica de Datos Abiertos y se actualiza periodicamente.'
              ]}
            />
          }
        />
        <Route path="/cedulas-profesionales/busqueda" element={<SearchPage />} />
        <Route
          path="/cedulas-profesionales/validar-constancia"
          element={
            <InfoPage
              title="Validar Constancia de Situacion Profesional"
              breadcrumb="Validar Constancia"
              paragraphs={[
                'En esta seccion podras validar la autenticidad de una constancia de situacion profesional.',
                'Proximamente se habilitara la consulta por folio y codigo de verificacion para confirmar su vigencia.'
              ]}
            />
          }
        />
        <Route
          path="/terminos-y-condiciones"
          element={
            <InfoPage
              title="Terminos y Condiciones"
              breadcrumb="Terminos y Condiciones"
              paragraphs={[
                'El uso de este portal implica la aceptacion de los terminos y condiciones publicados por la autoridad competente.',
                'Te recomendamos revisar este apartado para conocer alcances, responsabilidades y tratamiento de la informacion.'
              ]}
            />
          }
        />
        <Route
          path="/especialistas/cirugia-plastica-estetica-y-reconstructiva"
          element={
            <InfoPage
              title="Especialistas: Cirugia Plastica, Estetica y Reconstructiva"
              breadcrumb="Especialistas"
              paragraphs={[
                'Consulta informacion de profesionistas especialistas de acuerdo con su area de formacion.',
                'Este apartado sirve como referencia para identificar especialistas con registro oficial.'
              ]}
            />
          }
        />
        <Route
          path="/cedulas-estatales"
          element={
            <InfoPage
              title="Cedulas Estatales"
              breadcrumb="Cedulas Estatales"
              paragraphs={[
                'Aqui encontraras informacion relacionada con tramites y referencias de cedulas emitidas en las entidades federativas.',
                'Para detalles especificos, consulta tambien los portales de cada autoridad estatal.'
              ]}
            />
          }
        />
        <Route
          path="/datos-abiertos/autorizaciones-provisionales"
          element={
            <InfoPage
              title="Autorizaciones Provisionales"
              breadcrumb="Autorizaciones Provisionales"
              paragraphs={[
                'Conoce la informacion disponible sobre autorizaciones provisionales publicadas como datos abiertos.',
                'Los datasets se actualizan de forma periodica para su consulta y reutilizacion.'
              ]}
            />
          }
        />
        <Route
          path="/datos-abiertos/titulos-electronicos"
          element={
            <InfoPage
              title="Titulos Electronicos"
              breadcrumb="Titulos Electronicos"
              paragraphs={[
                'Este apartado concentra informacion de titulos electronicos dentro del esquema de datos abiertos.',
                'Puedes utilizar los recursos publicados para analisis, trazabilidad y consulta publica.'
              ]}
            />
          }
        />
        <Route
          path="/contacto"
          element={
            <InfoPage
              title="Contacto"
              breadcrumb="Contacto"
              paragraphs={[
                'Para dudas o aclaraciones, utiliza los canales oficiales de atencion de la Direccion General de Profesiones.',
                'Incluye el mayor detalle posible en tu solicitud para recibir una respuesta mas precisa.'
              ]}
            />
          }
        />
        <Route
          path="/tramites"
          element={
            <InfoPage
              title="Tramites"
              breadcrumb="Tramites"
              paragraphs={['Consulta los tramites disponibles y sus requisitos dentro del portal institucional.']}
            />
          }
        />
        <Route
          path="/gobierno"
          element={
            <InfoPage
              title="Gobierno"
              breadcrumb="Gobierno"
              paragraphs={['Encuentra informacion institucional y enlaces oficiales del Gobierno de Mexico.']}
            />
          }
        />
        <Route path="*" element={<Navigate to="/bienvenida" replace />} />
      </Routes>

      <Footer />
    </div>
  )
}

export default App
