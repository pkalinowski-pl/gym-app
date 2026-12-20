import piotrasAvatar from '../assets/avatars/piotras.jpg'
import lukaszerAvatar from '../assets/avatars/lukaszer.jpg'
// Ikony dni treningowych (PNG z przezroczystym tłem)
import klataIcon from '../assets/menu/klata.png'
import plecyIcon from '../assets/menu/plecy.png'
import nogiIcon from '../assets/menu/nogi.png'

// Plan treningowy: dni i ćwiczenia.
// Każde ćwiczenie ma stałe "id" – po nim będziemy zapisywać wyniki i rysować wykresy.
// Przysiady i RDL mają to samo id w obu wariantach nóg, więc ich progres jest wspólny.

const przysiady = { id: 'przysiady-ze-sztanga', name: 'Przysiady ze sztangą' }
const rdl = { id: 'rdl', name: 'RDL' }
const brzuch = { id: 'brzuch', name: 'Brzuch' }

// Dni treningowe. Klucz = id dnia (tak zapiszemy go w danych: "klata", "nogi-1" itd.)
export const DAYS = {
  klata: {
    id: 'klata',
    name: 'Klata',
    exercises: [
      { id: 'wyciskanie-sztangi-lezac', name: 'Wyciskanie sztangi leżąc' },
      { id: 'wyciskanie-hantli-skos-dodatni', name: 'Wyciskanie hantli na skosie dodatnim' },
      { id: 'wznosy-hantli-bokiem', name: 'Wznosy hantli bokiem' },
      { id: 'rozpietki', name: 'Rozpiętki' },
      { id: 'biceps-modlitewnik', name: 'Biceps modlitewnik' },
    ],
  },
  plecy: {
    id: 'plecy',
    name: 'Plecy',
    exercises: [
      { id: 'sciaganie-drazka-nachwytem', name: 'Ściąganie drążka wyciągu górnego nachwytem szeroko' },
      { id: 'wioslowanie-hantlem', name: 'Wiosłowanie hantlem jednorącz w oparciu o ławkę' },
      { id: 'face-pulls', name: 'Face pulls' },
      { id: 'sciaganie-liny-gorny', name: 'Ściąganie liny na wyciągu górnym' },
      { id: 'sciaganie-nad-glowa-dolny', name: 'Ściąganie nad głową na wyciągu dolnym' },
    ],
  },
  'nogi-1': {
    id: 'nogi-1',
    name: 'Nogi – Wariant 1',
    exercises: [
      przysiady,
      rdl,
      { id: 'rozwieranie', name: 'Rozwieranie' },
      { id: 'zgniatanie', name: 'Zgniatanie' },
      brzuch,
    ],
  },
  'nogi-2': {
    id: 'nogi-2',
    name: 'Nogi – Wariant 2',
    exercises: [
      przysiady,
      rdl,
      { id: 'wyprosty-nog', name: 'Wyprosty nóg' },
      { id: 'lydki', name: 'Łydki' },
      brzuch,
    ],
  },
}

// Lista wszystkich ćwiczeń bez powtórzeń (przysiady, RDL i brzuch są w dwóch wariantach).
// Używana do wyboru ćwiczenia na zakładce Progres.
export const ALL_EXERCISES = Object.values(DAYS)
  .flatMap((day) => day.exercises)
  .filter((exercise, index, list) => list.findIndex((e) => e.id === exercise.id) === index)

// Trzy karty na panelu głównym. "Nogi" nie wskazują jednego dnia, tylko wybór wariantu.
export const MENU_CARDS = [
  { id: 'klata', label: 'Klata', emoji: '❤️💪', image: klataIcon, day: 'klata' },
  { id: 'plecy', label: 'Plecy', emoji: '😌🧍', image: plecyIcon, day: 'plecy' },
  { id: 'nogi', label: 'Nogi', emoji: '😭🦵', image: nogiIcon, variants: ['nogi-1', 'nogi-2'] },
]

// Dostępne profile (bez logowania). "avatar" to zdjęcie z src/assets/avatars;
// emoji zostaje jako zapasowa grafika, gdyby zdjęcie się nie wczytało.
export const USERS = [
  { id: 'piotras', name: 'Piotras', emoji: '🦍', avatar: piotrasAvatar },
  { id: 'lukaszer', name: 'Łukaszer', emoji: '🐻', avatar: lukaszerAvatar },
]
