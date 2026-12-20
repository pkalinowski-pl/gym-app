import { useState } from 'react'
import logo from '../assets/intro/logo.png'
import piotri from '../assets/intro/piotri.png'
import lukasz from '../assets/intro/lukasz.png'
import gogisSheet from '../assets/intro/gogis-sheet.webp'

// Nagłówek ekranu startowego: logo PurrGainz, po bokach awatary Piotri i Łukasza,
// a pośrodku przerażony Gogiś, który rozgląda się w obie strony.
// Przy uruchomieniu aplikacji (animate = true) awatary wsuwają się z boków, a logo i Gogiś
// się pojawiają (~0,8 s). Dotknięcie nagłówka kończy to wejście od razu.
// Rozglądanie się Gogisia trwa w pętli przez cały pobyt na ekranie (animacja CSS w index.css,
// więc nie obciąża Reacta). Style ruchu są w index.css.

// Postacie są ucięte przez krawędź obrazka, więc dół i boki zanikają miękko
const FADE = 'radial-gradient(ellipse 55% 80% at 50% 38%, #000 62%, transparent 100%)'
const maskStyle = { maskImage: FADE, WebkitMaskImage: FADE }

// Gogiś to arkusz 30 klatek (6 kolumn × 5 rzędów). Wokół każdej klatki jest przezroczysty
// margines, żeby przy skalowaniu (np. na ekranach 3x) nie "przeciekał" brzeg sąsiedniej klatki.
// Pozycja statyczna = ostatnia klatka (patrzy przed siebie), gdy ktoś ma wyłączone animacje.
const gogisStyle = {
  ...maskStyle,
  backgroundImage: `url(${gogisSheet})`,
  backgroundSize: '600% 500%',
  backgroundPosition: '100% 100%',
}

function IntroHeader({ animate }) {
  const [skipped, setSkipped] = useState(false)
  const play = animate && !skipped

  return (
    <div className="mb-4 flex flex-col items-center" onClick={() => setSkipped(true)}>
      <img src={logo} alt="PurrGainz" className={`mb-1 w-56 ${play ? 'intro-logo' : ''}`} />
      <div className="flex w-full max-w-xs items-end justify-center">
        <img
          src={piotri}
          alt="Piotri"
          className={`aspect-square w-[28%] object-contain ${play ? 'intro-left' : ''}`}
          style={maskStyle}
        />
        <div
          role="img"
          aria-label="Gogiś"
          className={`gogis-look aspect-square w-[44%] bg-no-repeat ${play ? 'intro-pop' : ''}`}
          style={gogisStyle}
        />
        <img
          src={lukasz}
          alt="Łuki"
          className={`aspect-square w-[28%] object-contain ${play ? 'intro-right' : ''}`}
          style={maskStyle}
        />
      </div>
    </div>
  )
}

export default IntroHeader
