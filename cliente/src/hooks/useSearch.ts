import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchPublicEstudiantes, type PublicEstudiantesParams } from '../services/estudiantes'
import type { SearchRow, SearchTab } from '../types/search'
import type { EstudianteApi } from '../types/estudiante'

function toSearchRow(e: EstudianteApi): SearchRow {
  return {
    cedula: e.cedula,
    nombre: e.nombre,
    primerApellido: e.primerApellido,
    segundoApellido: e.segundoApellido ?? '',
    genero: e.genero,
    institucion: e.institucion,
    profesion: e.profesion,
    entidad: e.entidad,
    anioRegistro: e.anioRegistro,
  }
}

export function useSearch() {
  const [activeTab, setActiveTab] = useState<SearchTab>('cedula')
  const [nombre, setNombre] = useState('')
  const [primerApellido, setPrimerApellido] = useState('')
  const [segundoApellido, setSegundoApellido] = useState('')
  const [curp, setCurp] = useState('')
  const [numeroCedula, setNumeroCedula] = useState('')
  const [resultados, setResultados] = useState<SearchRow[]>([])
  const [mostrarResultados, setMostrarResultados] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [listParams, setListParams] = useState<PublicEstudiantesParams | null>(null)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [listError, setListError] = useState('')

  useEffect(() => {
    if (listParams === null) {
      return
    }
    let cancelled = false
    ;(async () => {
      setIsLoading(true)
      setListError('')
      try {
        const res = await fetchPublicEstudiantes({
          ...listParams,
          page: currentPage,
        })
        if (cancelled) {
          return
        }
        setResultados(res.data.map(toSearchRow))
        setLastPage(Math.max(1, res.meta.last_page))
        setTotal(res.meta.total)
      } catch (e) {
        if (!cancelled) {
          setListError(e instanceof Error ? e.message : 'No se pudo cargar la lista.')
          setResultados([])
          setLastPage(1)
          setTotal(0)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [listParams, currentPage])

  const runSearch = () => {
    setListError('')
    if (activeTab === 'cedula') {
      const c = numeroCedula.trim()
      if (!c) {
        setListError('Ingresa el numero de cedula.')
        return
      }
      setListParams({ search: c })
    } else {
      const n = nombre.trim()
      const pa = primerApellido.trim()
      if (!n || !pa) {
        setListError('Nombre y primer apellido son obligatorios.')
        return
      }
      const params: PublicEstudiantesParams = { nombre: n, primerApellido: pa }
      const sa = segundoApellido.trim()
      if (sa) {
        params.segundoApellido = sa
      }
      const cu = curp.trim()
      if (cu) {
        params.curp = cu
      }
      setListParams(params)
    }
    setCurrentPage(1)
    setMostrarResultados(true)
  }

  const applyCedulaFromUrl = useCallback((cedula: string) => {
    const v = cedula.trim()
    if (!v) {
      return
    }
    setActiveTab('cedula')
    setNumeroCedula(v)
    setListParams({ search: v })
    setCurrentPage(1)
    setMostrarResultados(true)
  }, [])

  const clearSearch = () => {
    setNombre('')
    setPrimerApellido('')
    setSegundoApellido('')
    setCurp('')
    setNumeroCedula('')
    setResultados([])
    setMostrarResultados(false)
    setCurrentPage(1)
    setListParams(null)
    setListError('')
    setLastPage(1)
    setTotal(0)
  }

  const totalPages = lastPage
  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages],
  )

  return {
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
    resultados,
    mostrarResultados,
    currentPage,
    setCurrentPage,
    runSearch,
    clearSearch,
    totalPages,
    currentRows: resultados,
    pageNumbers,
    allCount: total,
    isLoading,
    listError,
    applyCedulaFromUrl,
  }
}
