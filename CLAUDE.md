# Przygotowanie do sesji (study-prep)
_Projekt w obszarze `learning` · utworzony 2026-12-07 · status: aktywny_

@STATUS.md
@MEMORY.md

## Brief (z ankiety startowej)
- **Cel:** przejść przez lekcje studiów (administracja i zarządzanie, w całości zdalnie) i przygotować się optymalnie do sesji od **2027-01-15**. Przepływ:
  1. **Lekcja:** Greg wrzuca PDF z lekcji do folderu `inbox/` → Claude robi notatkę (max 300 słów).
  2. **Testy próbne** (nie na zaliczenie): Greg wysyła zrzut pytania → Claude podaje odpowiedzi + krótkie wyjaśnienie; każde pytanie trafia do bazy.
  3. **Aplikacja testowa:** z bazy pytań powstaje aplikacja do nauki przed egzaminami.
- **Dlaczego:** Greg ma na naukę do 2 godzin tygodniowo (praca zmianowa 12 h). Krótkie notatki i trening na pytaniach w formie egzaminu dają najwięcej w najkrótszym czasie.
- **Sukces / definicja ukończenia:** przed 2027-01-15: każda lekcja przedmiotów z sesji ma notatkę i pytania w bazie; aplikacja testowa działa na iPhonie bez zasięgu (powtórki błędów, symulacja egzaminu, nauka z wyjaśnieniem, postęp przedmiotów); Greg robi w niej symulacje egzaminu. Projekt zamykamy po sesji.
- **Termin i kamienie milowe:**
  1. do 2026-12-13 — lista przedmiotów i lekcji z platformy; PDF-y w `inbox/`; pierwsze notatki,
  2. na bieżąco — notatka + pytania z każdej lekcji; pytania z testów próbnych,
  3. ok. 2026-12-20 — wybór formy aplikacji (sprawdzone opcje offline na iPhonie) i wersja 1 (nauka z wyjaśnieniem + powtórki błędów),
  4. ok. 2027-01-03 — symulacja egzaminu i postęp przedmiotów,
  5. 2027-01-04…14 — powtórki i symulacje; 2027-01-15 sesja.
- **Stan wyjściowy:** studia w całości zdalne, lekcje do samodzielnego przerobienia na platformie uczelni. Przedmioty i liczba lekcji — jeszcze nieznane (Greg sprawdzi). Plan zajęć Verbis w kalendarzu jest pusty. Materiały w iCloud Drive (ergonomia, lotnicze) to stare rzeczy z podyplomówek — nie dotyczą projektu.
- **Ograniczenia:** do 2 h nauki tygodniowo; Greg często pisze z iPhone'a i bywa bez zasięgu; Mac M1 8 GB; tylko wbudowane narzędzia (bez instalacji bez zgody).
- **Rezultat i forma:** notatki `.md` (max 300 słów), baza pytań, aplikacja na iPhone'a działająca offline — PWA „Administracja i zarządzanie” w `app/` (od 2026-12-13; interfejs według Apple HIG).
- **Dane wrażliwe:** brak. PDF-y i zrzuty to materiały uczelni (prawa autorskie) — tylko do prywatnej nauki, poza gitem, niczego nie publikujemy.

## Przepływ pracy (dla Claude)
- **Nowa lekcja** („nowa lekcja”, „jest PDF”): weź plik z `inbox/` → przenieś do `lessons/<przedmiot>/` (nigdy nie usuwaj) → notatka `notes/<przedmiot>/NN-<temat>.md` → 5–10 pytań wielokrotnego wyboru do `questions/<przedmiot>.json` + 3–6 fiszek do `cards/<przedmiot>.json` (nazwa lekcji w `questions/subjects.json`) → `python3 tools/build_pack.py` → wyślij notatkę Gregowi (SendUserFile) i napisz „nowy pakiet” (Greg: Ustawienia → Wczytaj nowy pakiet).
- **Test próbny** (zrzut w czacie albo w `inbox/`): odpowiedzi + 1–2 zdania wyjaśnienia na podstawie lekcji → pytanie do bazy (bez duplikatów) → zrzut do `tests/`.
- Formaty: PDF czytam wprost; Word — `textutil`; prezentacje `.pptx` — tekst slajdów z XML (python3, bez instalacji); stare `.ppt/.pps` — eksport do PDF przez Keynote.

## Formaty plików
- **Notatka** (`notes/<przedmiot>/NN-<temat>.md`): tytuł, przedmiot, nr lekcji, plik źródłowy; potem najwyżej 300 słów: najważniejsze tezy, pojęcia z definicjami, „Zapamiętaj” (2–3 zdania). Mało znaczników markdown — Greg czyta w Plikach na iPhonie.
- **Baza pytań** (`questions/<przedmiot>.json`): lista obiektów
  `{"id": "<przedmiot>-<lekcja>-<nr>", "lesson": "NN", "q": "…", "options": ["…"], "correct": [0, 2], "explain": "…", "source": "note|test", "added": "RRRR-MM-DD"}`.
  `source: "test"` = pytanie z testu Grega (zrzut, test na platformie) — aplikacja pokazuje je osobno („Z testu”); `"note"` = pytanie ułożone przez Claude z notatki.
  Pytania wielokrotnego wyboru (kilka dobrych odpowiedzi) — jak na egzaminie. Opcjonalnie `"confidence": "medium|low"`, gdy klucz niepewny (aplikacja pokaże „Klucz niepewny”).
- **Fiszki** (`cards/<przedmiot>.json`): `{"id": "<przedmiot>-<lekcja>-f<nr>", "lesson": "NN", "front": "pojęcie", "back": "1–2 zdania", "added": "RRRR-MM-DD"}`.
- **Przedmioty** (`questions/subjects.json`): `id` (= nazwa pliku), `name`, `lessons` {"NN": "nazwa lekcji"}.

## Zasady dla Claude w tym projekcie
- Notatki własnymi słowami, po polsku, max 300 słów (wybór Grega). Nie przepisuj materiałów uczelni.
- Przepisy prawa (np. KPA, prawo administracyjne): najpierw zbiór przepisów Grega (`learning/docs/administrative-law.md`), potem stan aktualny (API ELI Sejmu / Dziennik Ustaw), z numerem aktu i datą; gdy lekcja jest nieaktualna — zaznacz różnicę. Brak aktu w zbiorze → zaproponuj dopisanie.
- W odpowiedziach do testów: gdy nie masz pewności — powiedz to; opieraj się na materiale lekcji.
- Testy próbne nie są na zaliczenie. Egzamin Greg zdaje sam — aplikacja służy do przygotowania.
- Greg ma do 2 h tygodniowo: krótkie bloki (jedna lekcja = jedna krótka sesja), bez długich wykładów.
- Odpowiedzi krótkie, pod iPhone'a; po każdej nowej lub poprawionej notatce — od razu SendUserFile.
- Termin sesji i egzaminów → propozycja wpisu w Kalendarzu Google (dodaję po zgodzie).

## Pliki
- `inbox/` — **tu Greg wrzuca** PDF-y lekcji i zrzuty testów (poza gitem)
- `lessons/<przedmiot>/` — przerobione PDF-y lekcji (poza gitem)
- `tests/` — zrzuty testów próbnych (poza gitem)
- `notes/<przedmiot>/` — notatki z lekcji
- `questions/` — baza pytań (JSON, jeden plik na przedmiot)
- `cards/` — fiszki (JSON, jeden plik na przedmiot)
- `pack/question-pack.json` — pakiet dla aplikacji (budowany skryptem, nie edytować ręcznie; zawiera też notatki `notes/t<N>/` — po nowej notatce przebuduj)
- `tools/build_pack.py` — budowa i kontrola pakietu
- `app/` — aplikacja „Administracja i zarządzanie” (PWA; po zmianie podbij VERSION/BUILD w `app.js` i `sw.js`; test z kopii w scratchpadzie, serwer `study-app` w `.claude/launch.json`)
- `data/` — kopie postępu z iPhone'a
- `docs/` — ściągi: [deploy.md](docs/deploy.md) (instalacja i obsługa aplikacji)
