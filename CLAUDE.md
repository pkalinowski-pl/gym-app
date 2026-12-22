# Projekt: PurrGainz – dziennik treningowy (Piotri & Łuki)

Nazwa aplikacji: **PurrGainz** (logo na ekranie startowym, tytuł strony i podpis ikony na telefonie). Ikona: szary kot napinający biceps (`public/icons/`).

## Cel projektu
Prosta, mobilna aplikacja webowa (PWA, mobile-first, dark mode) do śledzenia treningów siłowych i progresu dla dwóch użytkowników.

Główne założenia:
- **Szybkość na siłowni:** od otwarcia aplikacji do wpisania wyniku ma być jak najmniej kroków. Animacje nie mogą blokować klikania.
- **Spokój na ekranie:** mało przycisków i informacji naraz. Rzadziej używane opcje pokazują się dopiero, gdy są potrzebne.
- **Bezpieczeństwo danych:** aktualizacje aplikacji nie mogą kasować ani psuć zapisanych treningów.

## Użytkownicy
- Na ekranie startowym prosty wybór profilu: **Piotri** lub **Łuki** (bez hasła i logowania na tym etapie).
- W kodzie i danych profile mają id `piotras` i `lukaszer`. **Nie zmieniać ich**, bo pod nimi zapisana jest historia treningów.
- Każda osoba ma własną, niezależną historię treningów i wykresy.

## Nawigacja i widoki
Dolny pasek: **Trening**, **Progres**, **Dane**.

1. **Ekran wyboru użytkownika** – logo, awatary Piotri i Łuki, a między nimi animowany Gogiś.
2. **Główny panel treningowy** – 3 karty dni treningowych z ikonami kotów: **Klata**, **Plecy**, **Nogi** (po wejściu wybór: **Wariant 1** lub **Wariant 2**).
3. **Widok treningu (wybrany dzień)**:
   - Lista ćwiczeń, szybkie wpisywanie ciężaru (kg) i liczby powtórzeń, przycisk „Zapisz trening”.
   - Przy każdym ćwiczeniu ostatni zapisany wynik. Jego dotknięcie wpisuje go w pola, a w pustych polach jest szarą podpowiedzią.
   - Każda zmiana od razu trafia do szkicu (osobno dla profilu i dnia), więc wyjście z ekranu nie kasuje wpisanych liczb.
   - Domyślnie 3 takie same serie: jedna para pól kg/powtórzenia zmienia wszystkie naraz.
   - Po dotknięciu „3 serie” można dodać lub usunąć serię albo wybrać jedną i zmienić tylko ją (w tych samych polach).
4. **Progres** – dwa widoki:
   - **Wykres:** wybór ćwiczenia i wykres ciężaru maksymalnego / objętości w czasie (Recharts).
   - **Historia:** lista treningów od najnowszego; dotknięcie otwiera trening do poprawienia (serie, data) lub usunięcia.
5. **Dane** – kopia zapasowa i import JSON, eksport CSV do analizy na komputerze.

## Stan i kierunek rozwoju
- **Gotowe:** treningi z elastycznymi seriami, wykresy, PWA, publikacja na Netlify (automatycznie po wysłaniu na `main`), kopie zapasowe i eksport.
- **Następny duży krok:** synchronizacja przez Supabase. Zapis najpierw lokalnie, żeby aplikacja działała bez zasięgu, a wysyłka do bazy w tle.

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
- **Wygląd:** ciemne tło, jasnobeżowy akcent (`beige-*` w `src/index.css`), czcionka Nunito.
- **Zapis danych (MVP):** `localStorage` (każdy profil pod osobnym kluczem, żeby dane się nie mieszały). Zmiana formatu danych wymaga migracji w `src/storage/storage.js`.
- **Język interfejsu:** Polski.
- **Zasady pracy dla agenta:**
  - Projektuj interfejs przede wszystkim pod telefon (duże przyciski, wygodne pola liczbowe do wpisywania jedną ręką na siłowni).
  - Zanim wprowadzisz dużą zmianę lub utworzysz wiele plików, przedstaw krótki plan i poczekaj na akceptację.
  - Pisz czytelny, prosty kod z krótkimi komentarzami po polsku przy ważniejszej logice.
  - Opisy commitów i wszystko, co widać na GitHubie, pisz po angielsku.
