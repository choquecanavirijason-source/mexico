import type { SearchTab } from '../../types/search'

type SearchCardProps = {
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
}

export function SearchCard(props: SearchCardProps) {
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
  } = props

  return (
    <section className="card">
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
          type="button"
        >
          Datos generales
        </button>
        <button
          className={`tab ${activeTab === 'cedula' ? 'active' : ''}`}
          onClick={() => setActiveTab('cedula')}
          type="button"
        >
          Numero de cedula
        </button>
      </div>

      <div className={`card__body ${activeTab === 'cedula' ? 'card__body--cedula' : ''}`}>
        <div className={ 'form-grid'}>
          {activeTab === 'cedula' ? (
            <label className="cedula-field">
              Numero de Cedula*:
              <input
                type="text"
                placeholder="Cedula"
                value={numeroCedula}
                onChange={(e) => setNumeroCedula(e.target.value)}
              />
            </label>
          ) : (
            <>
              <label>
                Nombre(s)*
                <input
                  type="text"
                  placeholder="Nombre(s)"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </label>
              <label>
                Primer Apellido*
                <input
                  type="text"
                  placeholder="Primer Apellido"
                  value={primerApellido}
                  onChange={(e) => setPrimerApellido(e.target.value)}
                />
              </label>
              <label>
                Segundo Apellido
                <input
                  type="text"
                  placeholder="Segundo Apellido"
                  value={segundoApellido}
                  onChange={(e) => setSegundoApellido(e.target.value)}
                />
              </label>
              <label className="curp-label">
  <div className="label-text-wrapper">
    CURP
  </div>
  
  <input
    type="text"
    placeholder="CURP"
    value={curp}
    onChange={(e) => setCurp(e.target.value)}
  />
</label>
            </>
          )}
        </div>

        <div className="actions">
          <button className="btn primary" onClick={onSearch} type="button">
            Buscar
          </button>
          <button className="btn secondary" onClick={onClear} type="button">
            Limpiar
          </button>
          <button className="btn muted" disabled type="button">
            Descargar CSV
          </button>
        </div>
      </div>
    </section>
  )
}
