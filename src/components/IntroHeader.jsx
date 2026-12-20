import { useState } from 'react'
import logo from '../assets/intro/logo.png'
import gogis from '../assets/intro/gogis.png'
import pushin from '../assets/intro/pushin.png'

// Nagłówek ekranu startowego: logo PurrGainz i dwie postacie (Gogiś i Pushin).
// Przy uruchomieniu aplikacji (animate = true) postacie wsuwają się z boków,
// a logo się pojawia (~0,8 s). Animacja nie blokuje niczego pod spodem,
// a dotknięcie nagłówka kończy ją od razu. Style animacji są w index.css.

// Postacie są ucięte przez krawędź obrazka, więc dół i boki zanikają miękko
const FADE = 'radial-gradient(ellipse 55% 80% at 50% 38%, #000 62%, transparent 100%)'

function IntroHeader({ animate }) {
  const [skipped, setSkipped] = useState(false)
  const play = animate && !skipped

  return (
    <div className="mb-4 flex flex-col items-center" onClick={() => setSkipped(true)}>
      <img
        src={logo}
        alt="PurrGainz"
        className={`mb-1 w-56 ${play ? 'intro-logo' : ''}`}
      />
      <div className="flex items-end justify-center gap-1">
        {[
          { src: gogis, alt: 'Gogiś', anim: 'intro-left' },
          { src: pushin, alt: 'Pushin', anim: 'intro-right' },
        ].map((c) => (
          <img
            key={c.alt}
            src={c.src}
            alt={c.alt}
            className={`h-28 w-28 object-contain ${play ? c.anim : ''}`}
            style={{ maskImage: FADE, WebkitMaskImage: FADE }}
          />
        ))}
      </div>
    </div>
  )
}

export default IntroHeader
