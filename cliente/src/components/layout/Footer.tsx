import { useState } from 'react'
import logoBlanco from '../../assets/images/logo_blanco.svg'
import facebookIcon from '../../assets/images/facebook.png'
import twitterIcon from '../../assets/images/twitter.png'
import instagramIcon from '../../assets/images/instagram.png'
import youtubeIcon from '../../assets/images/youtube.png'
import icon079 from '../../assets/images/079.png'

export function Footer() {
  const [mobileFooterOpen, setMobileFooterOpen] = useState({
    enlaces: false,
    gob: false,
  })

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__version">RNP v1.6.6</p>
        <div className="footer__brand">
          <img src={logoBlanco} alt="Gobierno de Mexico" />
        </div>

        <div className="footer__col">
          <button
            type="button"
            className="footer__accordion-toggle"
            onClick={() => setMobileFooterOpen((prev) => ({ ...prev, enlaces: !prev.enlaces }))}
            aria-expanded={mobileFooterOpen.enlaces}
          >
            <h4>Enlaces</h4>
            <span className="chevron">v</span>
          </button>
          <div className={`footer__accordion-content ${mobileFooterOpen.enlaces ? 'is-open' : ''}`}>
            <a href="#" style={{ textDecoration: 'none' }}>Datos abiertos de la SABG</a>
            <a href="#" style={{ textDecoration: 'none' }}>Marco Juridico</a>
            <a href="#" style={{ textDecoration: 'none' }}>Plataforma Nacional de Transparencia</a>
            <a href="#" style={{ textDecoration: 'none' }}>Transparencia para el pueblo</a>
            <a href="#" style={{ textDecoration: 'none' }}>Alerta</a>
          </div>
        </div>

        <div className="footer__col">
          <button
            type="button"
            className="footer__accordion-toggle"
            onClick={() => setMobileFooterOpen((prev) => ({ ...prev, gob: !prev.gob }))}
            aria-expanded={mobileFooterOpen.gob}
          >
            <h4>¿Que es gob.mx?</h4>
            <span className="chevron">v</span>
          </button>
          <div className={`footer__accordion-content ${mobileFooterOpen.gob ? 'is-open' : ''}`}>
            <p>
              Es el portal unico de tramites, informacion y participacion ciudadana.
              <a className="footer__inline-link" href="#" style={{ textDecoration: 'none' }}>
                {' '}
                Leer mas
              </a>
            </p>
            <a href="#" style={{ textDecoration: 'none' }}>Portal de datos abiertos</a>
            <a href="#" style={{ textDecoration: 'none' }}>Declaracion de accesibilidad</a>
            <a href="#" style={{ textDecoration: 'none' }}>Terminos y Condiciones</a>
          </div>
        </div>

        <div className="footer__col">
          <h4 className="footer__title-link">Denuncia contra servidores publicos</h4>
          <h4>Siguenos en</h4>
          <div className="social">
            <a href="#" className="social__item" aria-label="Facebook">
              <img src={facebookIcon} alt="" />
            </a>
            <a href="#" className="social__item" aria-label="X">
              <img src={twitterIcon} alt="" />
            </a>
            <a href="#" className="social__item" aria-label="Instagram">
              <img src={instagramIcon} alt="" />
            </a>
            <a href="#" className="social__item" aria-label="YouTube">
              <img src={youtubeIcon} alt="" />
            </a>
          </div>
          <div className="support">
            <img className="support__icon-image" src={icon079} alt="" />
          </div>
        </div>
      </div>
    </footer>
  )
}
