import logoBlanco from '../../assets/images/logo_blanco.svg'
import { useEffect, useId, useState, useRef, useLayoutEffect } from 'react'
import { NavLink } from 'react-router-dom'

type SiteNavProps = {
  sticky?: boolean
}

function dropLinkClass({ isActive }: { isActive: boolean }) {
  return 'nav-drop__link' + (isActive ? ' nav-drop__link--active' : '')
}

export function SiteNav({ sticky = true }: SiteNavProps) {
  const [topbarMenuOpen, setTopbarMenuOpen] = useState(false)
  const [subnavMenuOpen, setSubnavMenuOpen] = useState(false)
  const topbarMenuId = useId()
  const subnavMenuId = useId()

  const anyOpen = topbarMenuOpen || subnavMenuOpen

  useEffect(() => {
    if (!anyOpen) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllMenus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
    }
  }, [anyOpen])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 641px)')
    const onChange = () => {
      if (mq.matches) {
        closeAllMenus()
      }
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const openTopbarMenu = () => {
    setSubnavMenuOpen(false)
    setTopbarMenuOpen((o) => !o)
  }

  const openSubnavMenu = () => {
    setTopbarMenuOpen(false)
    setSubnavMenuOpen((o) => !o)
  }

  const closeAllMenus = () => {
    setTopbarMenuOpen(false)
    setSubnavMenuOpen(false)
  }

  // Helper for mobile dropdown state
  const [mobileDropdown, setMobileDropdown] = useState<string | null>(null)
  const [dropdownTop, setDropdownTop] = useState<number>(80)
  const inicioBtnRef = useRef<HTMLButtonElement>(null)
  const cedulasBtnRef = useRef<HTMLButtonElement>(null)
  const datosBtnRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (!subnavMenuOpen || !mobileDropdown) return;
    let btn: HTMLButtonElement | null = null;
    if (mobileDropdown === 'inicio') btn = inicioBtnRef.current;
    if (mobileDropdown === 'cedulas') btn = cedulasBtnRef.current;
    if (mobileDropdown === 'datos') btn = datosBtnRef.current;
    if (btn) {
      // Find the parent container (the nav-drop-panel)
      const panel = btn.closest('.nav-drop-panel--subnav') as HTMLElement | null;
      let top = btn.offsetTop + btn.offsetHeight;
      if (panel) {
        // If the panel is scrolled, adjust for scrollTop
        top = btn.offsetTop + btn.offsetHeight - panel.scrollTop;
      }
      setDropdownTop(top);
    }
  }, [mobileDropdown, subnavMenuOpen]);

  return (
    <div className={sticky ? 'site-nav' : undefined}>
      <div className="topbar-stack">
        <header className="topbar">
          <div className="container topbar__inner">
            <div className="brand" aria-label="Gobierno de México">
              <img src={logoBlanco} alt="Gobierno de México" />
            </div>
            <nav className="topbar__nav" aria-label="Accesos superiores">
              <NavLink to="https://www.gob.mx/segob/documentos/tramites-y-servicios-17706">Trámites</NavLink>
              <NavLink to="https://www.gob.mx/gobierno">Gobierno</NavLink>
             
              <NavLink
                to="/cedulas-profesionales/busqueda"
                className={({ isActive }) =>
                  'icon-btn icon-btn--search' + (isActive ? ' icon-btn--active' : '')
                }
                aria-label="Buscar cédulas profesionales"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M11 4a7 7 0 1 0 4.7 12.2l3.6 3.6 1.4-1.4-3.6-3.6A7 7 0 0 0 11 4zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"
                    fill="currentColor"
                  />
                </svg>
              </NavLink>
              <button
                type="button"
                className="icon-btn icon-btn--menu"
                aria-label={topbarMenuOpen ? 'Cerrar menú superior' : 'Abrir menú superior'}
                aria-expanded={topbarMenuOpen}
                aria-controls={topbarMenuId}
                onClick={openTopbarMenu}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" fill="currentColor" />
                </svg>
              </button>
            </nav>
          </div>
        </header>

        <div
          id={topbarMenuId}
          className={'nav-drop-panel nav-drop-panel--topbar' + (topbarMenuOpen ? ' nav-drop-panel--open' : '')}
          role="region"
          aria-label="Accesos trámites y gobierno"
          aria-hidden={!topbarMenuOpen}
        >
          <div className="container nav-drop-panel__inner" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem' }}>
            <NavLink to="https://www.gob.mx/segob/documentos/tramites-y-servicios-17706" className={dropLinkClass} onClick={closeAllMenus}>
              Trámites
            </NavLink>
            <NavLink to="https://www.gob.mx/gobierno" className={dropLinkClass} onClick={closeAllMenus}>
              Gobierno
            </NavLink>
            <NavLink
              to="/cedulas-profesionales/busqueda"
              className={({ isActive }) =>
                'nav-drop__link nav-drop__link--search' + (isActive ? ' nav-drop__link--active' : '')
              }
              onClick={closeAllMenus}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="nav-drop__search-icon">
                <path
                  d="M11 4a7 7 0 1 0 4.7 12.2l3.6 3.6 1.4-1.4-3.6-3.6A7 7 0 0 0 11 4zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"
                  fill="currentColor"
                />
              </svg>
            </NavLink>
          </div>
        </div>
      </div>

      <div className="subnav">
        <div className="container subnav__inner">
          <button
            type="button"
            className="subnav__menu-btn"
            aria-label={subnavMenuOpen ? 'Cerrar menú de secciones' : 'Abrir menú de secciones'}
            aria-expanded={subnavMenuOpen}
            aria-controls={subnavMenuId}
            onClick={openSubnavMenu}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" fill="currentColor" />
            </svg>
          </button>

          {/* Menú Desktop (Subnav Items) */}
          <div className="subnav__item has-dropdown">
            <NavLink to="/bienvenida">Inicio</NavLink>
            <div className="subnav__dropdown" role="menu">
              <NavLink to="/bienvenida" role="menuitem">Bienvenida</NavLink>
              <NavLink to="/terminos-y-condiciones" role="menuitem">Términos y Condiciones</NavLink>
            </div>
          </div>

          <div className="subnav__item has-dropdown">
            <NavLink to="/cedulas-profesionales/busqueda">Cédulas Profesionales</NavLink>
            <div className="subnav__dropdown" role="menu">
              <NavLink to="/cedulas-profesionales/busqueda" role="menuitem">Búsqueda</NavLink>
              <NavLink to="/cedulas-profesionales/validar-constancia" role="menuitem">Validar Constancia</NavLink>
            </div>
          </div>

          <NavLink to="/especialistas/cirugia-plastica-estetica-y-reconstructiva">
            Especialistas
          </NavLink>
          <NavLink to="/cedulas-estatales">Cédulas Estatales</NavLink>

          <div className="subnav__item has-dropdown">
            <NavLink to="/datos-abiertos/autorizaciones-provisionales">Datos Abiertos</NavLink>
            <div className="subnav__dropdown" role="menu">
              <NavLink to="/datos-abiertos/autorizaciones-provisionales" role="menuitem">Autorizaciones</NavLink>
              <NavLink to="/datos-abiertos/titulos-electronicos" role="menuitem">Títulos</NavLink>
            </div>
          </div>
          <NavLink to="/contacto">Contacto</NavLink>
        </div>

        {/* Panel Menú Móvil */}
        <div
          id={subnavMenuId}
          className={'nav-drop-panel nav-drop-panel--subnav' + (subnavMenuOpen ? ' nav-drop-panel--open' : '')}
          role="region"
          aria-hidden={!subnavMenuOpen}
        >
          <div className="container nav-drop-panel__inner nav-drop-panel__inner--sub">
            <nav className="mobile-nav-panel" aria-label="Secciones principales">
              <button
                ref={inicioBtnRef}
                type="button"
                className={
                  'mobile-nav-panel__trigger' +
                  (mobileDropdown === 'inicio' ? ' mobile-nav-panel__trigger--open' : '')
                }
                aria-expanded={mobileDropdown === 'inicio'}
                onClick={() => setMobileDropdown(mobileDropdown === 'inicio' ? null : 'inicio')}
              >
                <span className="mobile-nav-panel__label">Inicio</span>
                <span className="mobile-nav-panel__caret" aria-hidden>
                  ▾
                </span>
              </button>
              <button
                ref={cedulasBtnRef}
                type="button"
                className={
                  'mobile-nav-panel__trigger' +
                  (mobileDropdown === 'cedulas' ? ' mobile-nav-panel__trigger--open' : '')
                }
                aria-expanded={mobileDropdown === 'cedulas'}
                onClick={() => setMobileDropdown(mobileDropdown === 'cedulas' ? null : 'cedulas')}
              >
                <span className="mobile-nav-panel__label">Cédulas Profesionales</span>
                <span className="mobile-nav-panel__caret" aria-hidden>
                  ▾
                </span>
              </button>
              <NavLink
                to="/especialistas/cirugia-plastica-estetica-y-reconstructiva"
                className="mobile-nav-panel__link mobile-nav-panel__link--long"
                onClick={closeAllMenus}
              >
                Especialistas: Cirugía Plástica, Estética y Reconstructiva
              </NavLink>
              <NavLink to="/cedulas-estatales" className="mobile-nav-panel__link" onClick={closeAllMenus}>
                Cédulas Estatales
              </NavLink>
              <button
                ref={datosBtnRef}
                type="button"
                className={
                  'mobile-nav-panel__trigger' +
                  (mobileDropdown === 'datos' ? ' mobile-nav-panel__trigger--open' : '')
                }
                aria-expanded={mobileDropdown === 'datos'}
                onClick={() => setMobileDropdown(mobileDropdown === 'datos' ? null : 'datos')}
              >
                <span className="mobile-nav-panel__label">Datos Abiertos</span>
                <span className="mobile-nav-panel__caret" aria-hidden>
                  ▾
                </span>
              </button>
              <NavLink to="/contacto" className="mobile-nav-panel__link" onClick={closeAllMenus}>
                Contacto
              </NavLink>
            </nav>

            {/* Submenús (un solo bloque; evita duplicar overlays) */}
            {mobileDropdown === 'inicio' && (
              <div className="mobile-dropdown-popup" style={{ '--mobile-dropdown-top': dropdownTop + 'px' } as React.CSSProperties} onClick={() => setMobileDropdown(null)}>
                <div className="mobile-dropdown-popup__content" onClick={e => e.stopPropagation()}>
                  <button className="mobile-dropdown-popup__close" onClick={() => setMobileDropdown(null)} aria-label="Cerrar submenú">×</button>
                  <NavLink to="/bienvenida" className={dropLinkClass} onClick={() => { closeAllMenus(); setMobileDropdown(null); }}>Bienvenida</NavLink>
                  <NavLink to="/terminos-y-condiciones" className={dropLinkClass} onClick={() => { closeAllMenus(); setMobileDropdown(null); }}>Términos y Condiciones</NavLink>
                </div>
              </div>
            )}
            {mobileDropdown === 'cedulas' && (
              <div className="mobile-dropdown-popup" style={{ '--mobile-dropdown-top': dropdownTop + 'px' } as React.CSSProperties} onClick={() => setMobileDropdown(null)}>
                <div className="mobile-dropdown-popup__content" onClick={e => e.stopPropagation()}>
                  <button className="mobile-dropdown-popup__close" onClick={() => setMobileDropdown(null)} aria-label="Cerrar submenú">×</button>
                  <NavLink to="/cedulas-profesionales/busqueda" className={dropLinkClass} onClick={() => { closeAllMenus(); setMobileDropdown(null); }}>Búsqueda</NavLink>
                  <NavLink to="/cedulas-profesionales/validar-constancia" className={dropLinkClass} onClick={() => { closeAllMenus(); setMobileDropdown(null); }}>Validar Constancia</NavLink>
                </div>
              </div>
            )}
            {mobileDropdown === 'datos' && (
              <div className="mobile-dropdown-popup" style={{ '--mobile-dropdown-top': dropdownTop + 'px' } as React.CSSProperties} onClick={() => setMobileDropdown(null)}>
                <div className="mobile-dropdown-popup__content" onClick={e => e.stopPropagation()}>
                  <button className="mobile-dropdown-popup__close" onClick={() => setMobileDropdown(null)} aria-label="Cerrar submenú">×</button>
                  <NavLink to="/datos-abiertos/autorizaciones-provisionales" className={dropLinkClass} onClick={() => { closeAllMenus(); setMobileDropdown(null); }}>Autorizaciones provisionales</NavLink>
                  <NavLink to="/datos-abiertos/titulos-electronicos" className={dropLinkClass} onClick={() => { closeAllMenus(); setMobileDropdown(null); }}>Títulos electrónicos</NavLink>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}