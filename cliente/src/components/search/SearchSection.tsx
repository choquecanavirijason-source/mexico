import { useEffect, useRef } from 'react'
import { SearchCard } from './SearchCard'
import { ResultsTable } from './ResultsTable'
import type { SearchTab } from '../../types/search'
import type { SearchRow } from '../../types/search'

type SearchSectionProps = {
  activeTab: SearchTab
  setActiveTab: (tab: SearchTab) => void
  nombre: string
  setNombre: (value: string) => void
  primerApellido: string
  setPrimerApellido: (value: string) => void
  segundoApellido: string
  setSegundoApellido: (value: string) => void
  curp: string
  setCurp: (value: string) => void
  numeroCedula: string
  setNumeroCedula: (value: string) => void
  onSearch: () => void
  onClear: () => void
  mostrarResultados: boolean
  currentRows: SearchRow[]
  currentPage: number
  totalPages: number
  pageNumbers: number[]
  onPageChange: (page: number) => void
  onPrevPage: () => void
  onNextPage: () => void
  onDownloadConstancia: (row: SearchRow) => void
  isLoading?: boolean
  listError?: string
  allCount: number
}

export function SearchSection(props: SearchSectionProps) {
  const {
    activeTab,
    setActiveTab,
    nombre,
    setNombre,
    primerApellido,
    setPrimerApellido,
    segundoApellido,
    setSegundoApellido,
    curp,
    setCurp,
    numeroCedula,
    setNumeroCedula,
    onSearch,
    onClear,
    mostrarResultados,
    currentRows,
    currentPage,
    totalPages,
    pageNumbers,
    onPageChange,
    onPrevPage,
    onNextPage,
    onDownloadConstancia,
    isLoading,
    listError,
    allCount,
  } = props

  // Referencia para evitar bucles infinitos en la búsqueda inicial
  const hasAutoSearched = useRef(false)

  useEffect(() => {
    // 1. Obtener parámetros de la URL
    const params = new URLSearchParams(window.location.search)
    const cedulaParam = params.get('cedula')

    if (cedulaParam && !hasAutoSearched.current) {
      // 2. Seteamos el valor en el estado
      setNumeroCedula(cedulaParam)
      
      // 3. Cambiamos la pestaña activa a "cedula" (asumiendo que ese es el id del tab)
      setActiveTab('cedula' as SearchTab)

      // 4. Marcamos como buscado y disparamos la función
      hasAutoSearched.current = true
      
      // Pequeño delay para asegurar que el estado de React se procese
      setTimeout(() => {
        onSearch()
      }, 100)
    }
  }, [setNumeroCedula, setActiveTab, onSearch])

  return (
    <section className="content">
      <div className="container">
        <div className="breadcrumb">
        <svg className="icon-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          <span >Inicio</span>
          <span className="chevron">/</span>
          <span className="current">Busqueda de Cedulas Profesionales</span>
        </div>

        <h2 className="titlesection">Realiza tu búsqueda de forma segura y confiable.</h2>
        <div className="rule"></div>

        <p className="lead">
        Al ingresar los datos, los resultados te mostrarán que la persona
        profesionista cuenta con título registrado y cédula profesional expedida,
        cumpliendo con todos los requisitos de la ley. La información publicada en 
        este sitio se realiza con estricto apego a la 
        <strong> Política de Datos Abiertos</strong> y en congruencia con los principios 
        que rigen su publicación. Dicha información se actualiza de manera periódica; 
        en consecuencia, la Secretaría de Educación Pública se deslinda de cualquier 
        responsabilidad derivada de su uso, reproducción o modalidad que pudiera adquirir 
        en sitios web distintos al oficial.
      </p>

        <section className="notice">
      <h3>Descarga la Constancia de Situación Profesional</h3>
      <br></br>
      <p>
        Recuerda: <strong>La emisión de la Constancia es completamente gratuita.</strong>
      </p>
    </section>

        <SearchCard
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          nombre={nombre}
          setNombre={setNombre}
          primerApellido={primerApellido}
          setPrimerApellido={setPrimerApellido}
          segundoApellido={segundoApellido}
          setSegundoApellido={setSegundoApellido}
          curp={curp}
          setCurp={setCurp}
          numeroCedula={numeroCedula}
          setNumeroCedula={setNumeroCedula}
          onSearch={onSearch}
          onClear={onClear}
        />

        {listError && (
          <p className="search-api-error" role="alert">
            {listError}
          </p>
        )}

        {/* Muestra un loader si está buscando automáticamente */}
        {isLoading && !mostrarResultados && (
            <div className="loading-spinner">Buscando cédula...</div>
        )}

        {mostrarResultados && (
          <ResultsTable
            rows={currentRows}
            allCount={allCount}
            currentPage={currentPage}
            totalPages={totalPages}
            pageNumbers={pageNumbers}
            onPageChange={onPageChange}
            onPrev={onPrevPage}
            onNext={onNextPage}
            onDownloadConstancia={onDownloadConstancia}
            isLoading={isLoading}
          />
        )}
      </div>
    </section>
  )
}