# Pamięć: Przygotowanie do sesji (study-prep)
_Ustalenia, fakty, decyzje, preferencje — z datą. Nieaktualne poprawiaj lub usuwaj. Bez sekretów i danych wrażliwych._

## Kluczowe fakty
- (2026-12-07) Studia (administracja i zarządzanie) w całości zdalne; lekcje do samodzielnego przerobienia.
- (2026-12-07) Sesja od 2027-01-15. Egzamin: test online wielokrotnego wyboru, jak testy próbne.
- (2026-12-07) Testy próbne na platformie nie są na zaliczenie; typ pytań: wielokrotny wybór.
- (2026-12-07) Czas na naukę: do 2 h tygodniowo.
- (2026-12-07) Plan zajęć Verbis (subskrypcja w Kalendarzu Google) jest pusty — brak zdarzeń 2024–2027.
- (2026-12-07) iCloud Drive: „Materiały dydaktyczne-ergonomia pracy” = stara podyplomówka BHP; `Downloads/` = materiały lotnicze. Nie dotyczą projektu.
- (2026-12-07) Odczyt formatów sprawdzony: `.docx` (textutil) i `.pptx` (XML slajdów) działają; Keynote jest na Macu (dla `.ppt/.pps`).

- (2026-12-07, z eksportu claude.ai) Test cząstkowy 1 (10 pytań wielokrotnego wyboru, ~10 min) zrobiony na 7/10; platforma nie pokazała klucza. Pytania z analizą → `tests/2026-11-test-czastkowy-1.md`.
- (2026-12-07, z eksportu claude.ai) Stan na 2026-11-26: ok. 500 slajdów na zdjęciach do przerobienia na notatki. Czat „Notatki z administracji i zarządzania” (2026-12-01, 65 wiadomości) — do przejrzenia w eksporcie (`archive/claude-ai-export-2026-12-07/`).

- (2026-12-07, z eksportu claude.ai) Notatki z claude.ai → `notes/from-claude-ai/` (2 czaty): funkcje, cechy, podziały i modele administracji, prawo do dobrej administracji, etyka (X 2026); polityka finansowa państwa, budżet, NBP, administracja jako przedsiębiorstwo, zarządzanie publiczne, HR w administracji (XII 2026). Drugi test próbny (finanse publiczne) — 8/10.
- (2026-12-07) W claude.ai Claude odmówił pomocy w trakcie testu z licznikiem czasu, myśląc, że to egzamin na ocenę — Greg był sfrustrowany. Zasada: pomagam przy testach próbnych i nauce; przy egzaminie na ocenę nie podaję odpowiedzi — mówię to jasno od razu, a nie w połowie testu.
- (2026-12-07) OCR zrzutów-PDF w claude.ai robił tesseract (`-l pol`) w chmurze; na Macu tesseract nie jest zainstalowany — przy skanach PDF sprawdzić odczyt (Claude czyta obrazy sam) albo zapytać o instalację.

## Aplikacja (od 2026-12-13)
- (2026-12-13) Kod: `app/` (index.html, app.css, app.js, sw.js, manifest, icons/ — ikona § w pierścieniu, generator: Swift w scratchpadzie, wzór w LOG). Adres docelowy: `https://g100pa.github.io/administracja/` (repo `administracja`, Greg wgrywa sam). Dane w localStorage: `aiz.pack`, `aiz.progress`, `aiz.settings`, `aiz.run`.
- (2026-12-13) Pakiet: `tools/build_pack.py` łączy `questions/subjects.json` + `questions/<przedmiot>.json` + `cards/<przedmiot>.json` → `pack/question-pack.json` (format `aiz-pack`, sprawdza id, indeksy, lekcje). Kopia postępu: format `aiz-backup`, Greg zapisuje do `data/`.
- (2026-12-13) Powtórki: pudełka 0–5, odstępy 0/1/3/7/14/30 dni; pomyłka → jutro i „Powtórki błędów”, znika po dobrej odpowiedzi innego dnia (w tej samej sesji pytanie wraca raz, 3 pozycje dalej); opanowane = pudełko ≥ 3; przed sesją nic nie czeka dłużej niż do dnia przed egzaminem. Szybkie 10 min: do 6 zaległych, reszta nowe (do 10 pytań) + do 3 fiszek co 4. pozycję.
- (2026-12-13) Przedmiot roboczy `administracja` („Administracja publiczna”, lekcje 01–05 z notatek claude.ai, T1 = test cząstkowy 1) — do zmiany po liście przedmiotów. Pytania z testu z niepewnym kluczem mają `confidence` → etykieta „Klucz niepewny”.
- (2026-12-13) W notatce z claude.ai był błąd: postępowanie odwoławcze to 1 miesiąc (art. 35 § 3 KPA), nie 2 — poprawione w notatce.

## Platforma (od 2026-12-14)
- (2026-12-14) Uczelnia: **WSKZ** (Wyższa Szkoła Kształcenia Zawodowego), platforma `https://studia-online.pl`, kurs „Administracja i zarządzanie Semestr I”: `/kurs/1291276`. Logowanie robi Greg (wbudowana przeglądarka Claude na Macu). Cookies: „Tylko niezbędne”.
- (2026-12-14) 8 tematów (id): 1 Podstawy prawa administracyjnego (20684), 2 ZZL w administracji (20685), 3 Finanse publiczne i prawo finansowe (20686), 4 E-administracja (20687), 5 Postępowanie administracyjne (20688), 6 Organizacja i zarządzanie w sektorze publicznym (20689), 7 Prawo pracy i prawo urzędnicze (20690), 8 Etyka w administracji publicznej (20691); plus Projekt praktyczny (29654). Razem 18 lekcji (1.1–8.2) + „1.0 Wykład do tematu” (10 dodatkowych prezentacji z prawa i postępowania adm.). Test po temacie: `/kurs/1291276/<temat>/test`.
- (2026-12-14) Materiały lekcji to PDF-y w przeglądarce PDF na stronie (`/pobierz-material/<id>`, pdf.js): w każdej lekcji skrypt A4 (30–44 str.) + 1–4 prezentacje wykładowców (poziome, 11–96 slajdów); ok. 50 PDF-ów, ok. 110 MB. Wideo osobno (Greg ogląda sam).
- (2026-12-14) Pobieranie (za zgodą Grega): przeglądarka Claude blokuje wysyłkę ze strony na `127.0.0.1` (lokalny odbiornik nie działa), a każdy plik to osobne okno zapisu → w stronie składam ZIP bez kompresji (JS: CRC32 + nagłówki ZIP) z `fetch('/pobierz-material/<id>')` i daję jedno okno zapisu; Greg zapisał na Biurko (`~/Desktop/aiz-materialy.zip`, rozpakowane też tam). Potem `unzip` do `lessons/` i `swift tools/pdf2study.swift lessons` (PDFKit: `.txt` z każdej strony + JPEG slajdów prezentacji 1024 px, jakość 0,55; 24 s na 2035 stron).
- (2026-12-14) Nazwy plików: `lessons/t<temat>/<temat>-<lekcja>-<rodzaj>-<id>.pdf`, rodzaj: `skrypt` (główny tekst lekcji, A4), `prez` (prezentacja wykładowcy), `a4` (krótkie materiały dodatkowe); `1-0-prez-*` = wykład do tematu 1. Objętość: skrypt ok. 3,5–5,8 tys. słów (ok. 12–15 tys. tokenów) → 3–4 lekcje na czat.
- (2026-12-14) Przedmioty w aplikacji = 8 tematów WSKZ (id `t1-prawo-administracyjne`, `t2-zzl`, `t3-finanse-publiczne`, `t4-e-administracja`, `t5-postepowanie-administracyjne`, `t6-organizacja-i-zarzadzanie`, `t7-prawo-pracy-i-urzednicze`, `t8-etyka`), lekcje „1.1”, „1.2”… (+ „1.0”). Stary przedmiot `administracja` przemianowany na „Notatki z claude.ai (przekrojowo)”; (2026-12-15) rozdzielony na tematy i usunięty: 01–02 → 1.2, 03 → 6.2, 04 → 5.2, 05 → 8.2, T1 → 1.1/1.2; id `administracja-…` zostają (postęp), pole `moved_from`.
- (2026-12-14) Wideo: 34 nagrania, razem 48,6 h (lekcje 46–126 min; 7.2 bez wideo), webm 480/720/1080p, **bez napisów**. Na Macu: rozpoznawanie mowy po polsku tylko przez serwery Apple (brak na urządzeniu), AVFoundation nie czyta webm, brak ffmpeg → transkrypcja wymaga instalacji (ffmpeg + whisper.cpp, lokalnie) — propozycja: najpierw próba na jednym nagraniu.

- (2026-12-14) Notatki t2 (2.1–2.3) = skrypt + notatka z claude.ai; część treści z claude.ai (modele służby cywilnej, ewolucja zarządzania publicznego) pochodzi z prezentacji, nie ze skryptu — zostawiona.
- (2026-12-14) Pytania z grudniowych testów (ZZL → t2, finanse → t3) mają treść **odtworzoną** z odpowiedzi w czacie claude.ai (dokładnej treści pytań nie było); gdzie brakowało odpowiedzi do wyboru — dopisany dystraktor (zaznaczone w wyjaśnieniu). Pytania finansowe podejrzane o zły klucz (8/10): Prezes NBP/KNB i poręczenia (`confidence: low`), polityka ekspansywna (`medium`).
- (2026-12-14) Skrypt 1.2 nazywa trzeci typ podziału „specjalistyczny (dla celów specjalnych)” — poprawione wyjaśnienie pytania `administracja-T1-2` (wcześniej uznane za „złą nazwę”).

- (2026-12-14) Skrypty t3/t4 — uwagi: 3.1 i 3.2 podają Komisję Nadzoru Bankowego (nieaktualne, KNF od 2008) — pytania testowe trzymają się skryptu; tabela polityki fiskalnej w 3.1 ma literówkę („wzrost zatrudnienia i większe bezrobocie” — ma być mniejsze); 4.1 i 4.2 opisują dwa różne modele 4 poziomów e-usług (4.1: informacja → interakcja jedno-/dwukierunkowa → transakcja; 4.2: informacyjny → interakcyjny → transakcyjny → integracyjny) — w pytaniach rozdzielone; 4.1 nie wspomina e-Doręczeń (dopisane w notatce jako „poza skryptem”).
- (2026-12-14) Skrypty t5/t6 — uwagi: 6.1 zalicza do administracji centralnej też NIK i RIO (NIK to organ kontroli podległy Sejmowi, RIO — regionalne) — pytania trzymają się skryptu, bez tych przykładów; 6.1 podaje, że komendantów wojewódzkich PSP i Policji powołuje „właściwy organ centralny po opinii wojewody” (bez szczegółów); 5.2 wymienia tylko 2 nadzwyczajne środki zaskarżenia (wznowienie, nieważność) — w KPA są też m.in. uchylenie/zmiana decyzji (art. 154–155), nie dopisywałem.

## Decyzje
- (2026-12-13) Ankieta aplikacji (Greg): nazwa **„Administracja i zarządzanie”**; pytania **tylko na iPhonie** — strona (GitHub Pages) bez pytań, pakiet z iCloud wczytywany w aplikacji (materiały uczelni nie trafiają do internetu); duży przycisk na starcie: **„Szybkie 10 min”** (najpierw pomyłki, potem nowe, kilka fiszek); wygląd **jasny, „papierowy”**.
- (2026-12-13) Greg wybrał (przegląd, pomysł nr 1): aplikacja do nauki jak Siłka — PWA offline, testy i fiszki po 10 min, powtórki błędów, licznik do sesji; budowa od razu, pytania z PDF-ów później. Zastępuje krok „ok. 2026-12-20 sprawdzić opcje aplikacji”.
- (2026-12-07) PDF-y przez folder `inbox/` projektu w iCloud (Udostępnij → Zachowaj w Plikach) — działa z iPhone'a i Maca, offline; Skrót „GREG pomysł” przyjmuje tylko zdjęcia.
- (2026-12-14) **Wideo nie przetwarzamy** (Greg: „zostawiamy jak jest”) — bez transkrypcji i instalacji; notatki tylko ze skryptów i prezentacji, wideo Greg ogląda sam. Nie proponować ponownie.
- (2026-12-07) Notatka z lekcji: max 300 słów (wybór Grega); pytania osobno w bazie, nie w notatce.
- (2026-12-09) Greg sam robi PDF-y lekcji: zrzuty ekranu → PDF na Macu; wysyłanie PDF ze Skrótu „Pomysł” niepotrzebne (odrzucił propozycję).
- (2026-12-07) Testy próbne: Greg wysyła zrzut → odpowiedzi + krótkie wyjaśnienie → pytanie do bazy (najszybsze przy 2 h tygodniowo).
- (2026-12-07) Aplikacja testowa: wszystkie 4 funkcje — powtórki błędów, symulacja egzaminu, nauka z wyjaśnieniem, postęp przedmiotów; iPhone, także bez zasięgu. Forma — po sprawdzeniu opcji.
- (2026-12-07) Baza pytań w JSON (jeden plik na przedmiot) — łatwo z niej zbudować aplikację.
- (2026-12-07) PDF-y lekcji i zrzuty testów poza gitem (prawa autorskie, pliki binarne).

## Zmiany prawa względem skryptów (sprawdzone w ELI)
- (2026-12-14) Kodeks pracy jest w zbiorze przepisów (sekcja „Prawo pracy”, z listą nowel 2025–2026); szczegóły zmian — tam.
- (2026-12-14) Mobbing: od 5.11.2026 nowy art. 94³ k.p. (Dz.U. 2026 poz. 1046) — „uporczywe nękanie” (powtarzalne, nawracające lub stałe), bez „długotrwałości”; zadośćuczynienie min. 6× płaca minimalna; pracodawca od 10 osób — regulamin przeciwdziałania. Skrypt 7.1 ma stare brzmienie; pytanie w bazie ułożone tak, by klucz był dobry w obu wersjach.
- (2026-12-14) Układy zbiorowe: od 13.12.2025 ustawa z 5.11.2025 (Dz.U. 2025 poz. 1661), dział XI k.p. uchylony.
- (2026-12-14) Skrypt 7.2 pisze, że wyniki naboru zaskarża się do sądu administracyjnego — pominięte w notatce i pytaniach (niepewne).

## Preferencje Grega w tym projekcie
- (2026-12-14) Pytania z jego testów mają być oddzielone od pytań ułożonych przez Claude — w aplikacji osobno („Z testu”, od 1.1.0).
- Krótko: notatki max 300 słów; wszystko pod iPhone'a.

## Kalendarz
- (2026-12-07) Dodany (za zgodą Grega) wpis całodniowy „Sesja — start” 2027-01-15 w kalendarzu głównym, przypomnienie 14.01 o 9:00, id `i0nic4sj16sc5phgr4i4dgos5k`.

## Źródła i linki
- (2026-12-07) Zbiór przepisów prawa administracyjnego: `learning/docs/administrative-law.md` — punkt odniesienia dla notatek z lekcji o przepisach.
- (2026-12-07) Wzór aplikacji testowej: „Test kursowy strażaka ratownika OSP (515 pytań)” — strona Claude z września 2026: https://claude.ai/artifact/EoP4fiMsNvV9XWGR9dji3c — sprawdzić przy wyborze formy aplikacji (co działało, co poprawić) i przenieść do `789` razem z aplikacją testową (D-013; strona ma 1779 linii — kopiujemy przy budowie, nie wcześniej).
