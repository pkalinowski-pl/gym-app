# Projekt: Dziennik Treningowy (Piotras & Łukaszer)

## Cel projektu
Prosta, mobilna aplikacja webowa (PWA, mobile-first, dark mode) do śledzenia treningów siłowych i progresu dla dwóch użytkowników.

## Użytkownicy
- Na ekranie startowym prosty wybór profilu: **Piotras** lub **Łukaszer** (bez hasła i logowania na tym etapie).
- Każda osoba ma własną, niezależną historię treningów i wykresy.

## Nawigacja i widoki
1. **Ekran wyboru użytkownika** (Piotras / Łukaszer).
2. **Główny panel treningowy** – 3 główne karty/przyciski dni treningowych:
   - **Klata** (grafika: serce + klatka piersiowa)
   - **Plecy** (grafika: spokojna mina + plecy)
   - **Nogi** (grafika: płacząca mina + nogi) — po wejściu wybór wariantu: **Wariant 1** lub **Wariant 2**.
3. **Widok treningu (wybrany dzień)**:
   - Lista ćwiczeń z możliwością dodawania serii, szybkiego wpisywania ciężaru (kg) i liczby powtórzeń oraz przycisku „Zapisz trening”.
   - Przy każdym ćwiczeniu wyświetlanie ostatniego zapisanego wyniku (jako punkt odniesienia).
4. **Osobna zakładka „Progres” (Wykresy)**:
   - Wybór konkretnego ćwiczenia i wyświetlanie wykresu zmian ciężaru maksymalnego / objętości w czasie (biblioteka Recharts).

## Plan treningowy

### Klata
1. Wyciskanie sztangi leżąc
2. Wyciskanie hantli na skosie dodatnim
3. Wznosy hantli bokiem
4. Rozpiętki
5. Biceps modlitewnik

### Plecy
1. Ściąganie drążka wyciągu górnego nachwytem szeroko
2. Wiosłowanie hantlem jednorącz w oparciu o ławkę
3. Face pulls
4. Ściąganie liny na wyciągu górnym
5. Ściąganie nad głową na wyciągu dolnym

### Nogi – Wariant 1
1. Przysiady ze sztangą
2. RDL
3. Rozwieranie
4. Zgniatanie
5. Brzuch

### Nogi – Wariant 2
1. Przysiady ze sztangą
2. RDL
3. Wyprosty nóg
4. Łydki
5. Brzuch

## Stack technologiczny i zasady
- **Frontend:** React + Vite + Tailwind CSS.
- **Wykresy:** Recharts (lekka i prosta biblioteka pod Reacta).
- **Zapis danych (MVP):** `localStorage` (każdy profil pod osobnym kluczem, żeby dane się nie mieszały).
- **Język interfejsu:** Polski.
- **Zasady pracy dla agenta:**
  - Projektuj interfejs przede wszystkim pod telefon (duże przyciski, wygodne pola liczbowe do wpisywania jedną ręką na siłowni).
  - Zanim wprowadzisz dużą zmianę lub utworzysz wiele plików, przedstaw krótki plan i poczekaj na akceptację.
  - Pisz czytelny, prosty kod z krótkimi komentarzami po polsku przy ważniejszej logice.
