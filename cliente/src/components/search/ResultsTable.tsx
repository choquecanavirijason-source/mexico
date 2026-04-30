import type { SearchRow } from '../../types/search'

type ResultsTableProps = {
  rows: SearchRow[]
  allCount: number
  currentPage: number
  totalPages: number
  pageNumbers: number[]
  onPageChange: (page: number) => void
  onPrev: () => void
  onNext: () => void
  onDownloadConstancia: (row: SearchRow) => void
  isLoading?: boolean
}

export function ResultsTable(props: ResultsTableProps) {
  const {
    rows,
    allCount,
    currentPage,
    totalPages,
    pageNumbers,
    onPageChange,
    onPrev,
    onNext,
    onDownloadConstancia,
    isLoading,
  } = props

  return (
    <section className="result-card">
      <h3 className="result-title">Resultados de la Búsqueda</h3>
      {isLoading && <p className="result-loading">Cargando resultados...</p>}
      <div className="result-table-wrap">
        <table className="result-table">
          <thead>
            <tr>
              <th>Núm. Cédula</th>
              <th>Nombre</th>
              <th>Primer Apellido</th>
              <th>Segundo Apellido</th>
              <th>Género</th>
              <th>Institución</th>
              <th>Profesión</th>
              <th>Entidad Federativa Institución</th>
              <th>Año de Registro</th>
              <th>Constancia</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="empty-state">
                  Cargando...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="empty-state">
                  No se encontraron resultados
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.cedula}>
                  <td>{row.cedula}</td>
                  <td>{row.nombre}</td>
                  <td>{row.primerApellido}</td>
                  <td>{row.segundoApellido}</td>
                  <td style={{ textTransform: 'uppercase' }}>{row.genero}</td>
                  <td>{row.institucion}</td>
                  <td>{row.profesion}</td>
                  <td>{row.entidad}</td>
                  <td>{row.anioRegistro}</td>
                  <td>
                    <button
                      type="button"
                      className="constancia-btn"
                      aria-label="Descargar constancia en PDF"
                      disabled={isLoading}
                      onClick={() => onDownloadConstancia(row)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-6zm1 7V4.5L18.5 9H15zm-1 4h2v6h-2v-6zm-6 1.5A2.5 2.5 0 1 1 10.5 17 2.5 2.5 0 0 1 8 14.5z"
                          fill="currentColor"
                        />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {allCount > 0 && (
        <div className="pagination" aria-label="Paginacion de resultados">
          <button type="button" className="page-btn" onClick={onPrev} disabled={currentPage === 1}>
            «
          </button>

          {pageNumbers.map((page) => (
            <button
              key={page}
              type="button"
              className={`page-btn ${currentPage === page ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            className="page-btn"
            onClick={onNext}
            disabled={currentPage === totalPages}
          >
            »
          </button>
        </div>
      )}
    </section>
  )
}
