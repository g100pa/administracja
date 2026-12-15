# Dziennik: Przygotowanie do sesji (study-prep)
_Najnowsze na górze. Format: `## RRRR-MM-DD — temat sesji` + 2–5 linii: co zrobiliśmy, co dalej._

## 2026-12-15 — porządek: stary przedmiot rozdzielony na tematy
- 42 pytania i 21 fiszek z „Notatki z claude.ai” przeniesione: 01–02 → 1.2, 03 → 6.2, 04 → 5.2, 05 → 8.2, test cząstkowy T1 → 1.1/1.2 (dalej „Z testu”). Id bez zmian (postęp na iPhonie zostaje), pole `moved_from`.
- Usunięte 3 zdublowane fiszki (NPM, ponaglenie, podział terytorialny); stare pliki `administracja.json` usunięte (historia w git). Notatki `notes/from-claude-ai/` zostają jako tło.
- Pakiet: 214 pytań, 97 fiszek, 8 przedmiotów. Dalej: Greg wgrywa 1.2.0 i wczytuje nowy pakiet.

## 2026-12-14 (po 17:15) — notka: zmiany w aplikacji poza rozmową
- Zmiany w `app/app.css`, `app/app.js`, `app/sw.js` (aplikacja 1.1.0, lokalnie, czeka na wgranie) zrobione poza tą rozmową; wpisane w STATUS: pytania z testów Grega (`source: "test"`) pokazywane osobno („Z testu”). Ta sesja ich nie zmieniała.
- Dalej bez zmian: wykład 1.0 w nowym czacie; wgranie `app/` przez Grega (`docs/deploy.md`).

## 2026-12-14 (wieczór) — aplikacja 1.2.0: notatki lekcji
- Greg pytał o PDF-y lekcji na stronie — odradzone (strona publiczna, prawa autorskie uczelni); zamiast tego notatki Claude w aplikacji (przez pakiet, tylko na iPhonie). Wskazówka: Pliki → `lessons` → Zachowaj pobrane.
- `build_pack.py` dokłada `notes` (17 notatek, pakiet 150 KB); aplikacja 1.2.0: sekcja „Notatka” na górze lekcji (akapity, listy, pogrubienia, wyróżnione „Zapamiętaj”), „Notatka ·” w wierszu lekcji, liczba notatek w Ustawieniach. Test 375×812: 17/17 notatek bez surowego markdownu, nic nie wychodzi poza ekran.
- Poprawka liczenia: lekcji jest 17 (1.1–8.2), nie 18.
- Do wgrania: `app.js`, `app.css`, `sw.js`; potem nowy pakiet na iPhonie.

## 2026-12-14 (wieczór) — „Nieznany plik” przy wczytywaniu
- Komunikat oznacza, że wybrany plik JSON nie jest pakietem (np. plik z folderu `questions/` obok). Greg ma wybrać `pack/question-pack.json`. BUILD 2: komunikat mówi wprost, który plik wybrać (test: plik `t8-etyka.json` → nowy komunikat, pakiet → wczytany). Do wgrania: `app.js`, `sw.js`.

## 2026-12-14 (wieczór) — aplikacja 1.1.0 na GitHubie ✅
- Greg usunął stare repozytorium i wgrał od nowa; po drugiej próbie repozytorium ma tylko 8 plików aplikacji (`icons/` w folderze), sumy zgodne z `app/`, strona działa (wersja 1.1.0). Przeglądarka Claude nie rejestruje service workera na żadnej stronie (Siłka też) — offline sprawdza Greg na iPhonie.
- Dalej: Greg instaluje na iPhonie (część B ściągi).

## 2026-12-14 (wieczór) — sprawdzenie wgrania na GitHub
- Strona działa (https://g100pa.github.io/administracja/), ale: wersja 1.0.0 (sprzed zmian), ikony w korzeniu zamiast `icons/` (404), a w publicznym repozytorium 53 pliki luzem — w tym 12 PDF-ów lekcji WSKZ (28 MB), teksty lekcji, pliki pamięci projektu. Zalecone usunięcie repozytorium i wgranie od nowa tylko `app/`.

## 2026-12-14 (wieczór) — aplikacja 1.1.0: pytania z testów osobno
- Prośba Grega: oddzielić jego pytania z testów od pytań Claude. W bazie: 30 z testów (`source: "test"`: test cząstkowy 1, ZZL, finanse), 184 z notatek.
- Aplikacja 1.1.0: wiersz „Pytania z testów” na „Dziś” i w przedmiocie (sesja 10 pytań tylko z testów), etykieta „Z testu” przy pytaniu i w wyniku egzaminu, w lekcji dwie listy, w egzaminie wybór Wszystkie / Z testów / Z notatek. Test w przeglądarce (375×812): wszystko działa, segment mieści się.
- Dalej: Greg wgrywa cały `app/` (jeszcze nie był wgrany) i nowy pakiet.

## 2026-12-14 (wieczór) — notatki 7.1, 7.2, 8.1, 8.2
- Notatki ze skryptów WSKZ: `notes/t7/7-1-…`, `7-2-…`, `notes/t8/8-1-…`, `8-2-…` (268–286 słów); 8.2 połączona z notatką z claude.ai (2026-10-20).
- Baza: t7 20 pytań i 10 fiszek; t8 20 pytań i 10 fiszek. Pakiet: 214 pytań, 100 fiszek. Notatki wszystkich 17 lekcji gotowe.
- Sprawdzone w rejestrze ELI: od 5.11.2026 nowa definicja mobbingu (Dz.U. 2026 poz. 1046), od 13.12.2025 układy zbiorowe w osobnej ustawie (Dz.U. 2025 poz. 1661) — zaznaczone w notatce 7.1.
- Za zgodą Grega: Kodeks pracy i ustawa o układach zbiorowych dopisane do zbioru przepisów (`learning/docs/administrative-law.md`, sekcja „Prawo pracy”) — od teraz sprawdza je też poniedziałkowy przegląd przepisów.
- Dalej: wykład 1.0 (10 prezentacji) w nowym czacie.

## 2026-12-14 (noc) — notatki 5.1, 5.2, 6.1, 6.2
- Notatki ze skryptów WSKZ: `notes/t5/5-1-…`, `5-2-…`, `notes/t6/6-1-…`, `6-2-…` (256–296 słów).
- Baza: t5 21 pytań i 10 fiszek; t6 20 pytań i 10 fiszek. Pakiet: 174 pytania, 80 fiszek.
- Dalej: 7.1, 7.2, 8.1, 8.2 w nowym czacie (z notatką z claude.ai 2026-10-20 do 8.2).

## 2026-12-14 (późny wieczór) — notatki 3.1, 3.2, 4.1, 4.2
- Notatki ze skryptów WSKZ (3.1 połączona z notatką z claude.ai): `notes/t3/3-1-…`, `3-2-…`, `notes/t4/4-1-…`, `4-2-…` (266–294 słów).
- Baza: t3 +16 pytań (razem 26) i 9 fiszek; t4 20 pytań i 10 fiszek. Pakiet: 133 pytania, 60 fiszek.
- Zaznaczone w notatkach: KNB → KNF (od 2008), poza skryptem e-Doręczenia i podpis osobisty.
- Zbiór przepisów (`learning/docs/administrative-law.md`): dopisane ustawy o finansach publicznych, o NBP, o usługach zaufania + art. 216–227 Konstytucji; stan z rejestru ELI (ustawa o informatyzacji już tam była — dopisana tylko do rejestru).
- Dalej: 5.1, 5.2, 6.1, 6.2 w nowym czacie.

## 2026-12-14 (wieczór) — notatki 1.2, 2.1, 2.2, 2.3
- Notatki ze skryptów WSKZ (2.x połączone z notatkami z claude.ai): `notes/t1/1-2-…`, `notes/t2/2-1…2-3-…` (283–294 słów).
- Baza: +10 pytań i 5 fiszek (1.2), t2: 16 z notatek + 10 z testu ZZL, 10 fiszek; t3: 10 pytań z testu finansów. Pakiet: 97 pytań, 41 fiszek.
- Poprawione wyjaśnienie `administracja-T1-2` (podział specjalistyczny istnieje w skrypcie).
- Dalej: 3.1, 3.2 (z notatek claude.ai), potem 4.1, 4.2.

## 2026-12-14 — materiały z platformy WSKZ
- Platforma: studia-online.pl (WSKZ), 8 tematów, 18 lekcji + wykład 1.0; prezentacje to PDF-y. Za zgodą Grega pobrane 50 PDF-ów (102 MB, jeden ZIP z przeglądarki) → `lessons/`; z nich tekst stron i 1369 slajdów JPEG (`tools/pdf2study.swift`).
- Przedmioty w aplikacji = 8 tematów; notatka 1.1 + 9 pytań + 5 fiszek; pakiet 51/26.
- Dalej: notatki 1.2–8.2 po 3–4 lekcje na czat, potem wykład 1.0.

## 2026-12-13 — aplikacja „Administracja i zarządzanie” 1.0.0
- Ankieta: nazwa „Administracja i zarządzanie”, pytania tylko na iPhonie (pakiet z iCloud), duży przycisk „Szybkie 10 min”, wygląd jasny „papierowy”.
- Zbudowane: `app/` (PWA offline), baza 42 pytań + 21 fiszek z notatek i testu cząstkowego 1, `tools/build_pack.py` → `pack/question-pack.json`, ikona § (Swift + New York).
- Testy w przeglądarce: sesja z pomyłką i powrotem pytania, fiszki (gest), egzamin z końcem czasu, wczytanie pliku, układ (nic nie nachodzi). Poprawka: pomyłka nie znika z „Powtórek błędów” tego samego dnia.
- Dalej: Greg wgrywa na GitHub i instaluje (ściąga `docs/deploy.md`), potem PDF-y lekcji i lista przedmiotów.


## 2026-12-09 — sposób dostarczania lekcji
- Przy pomysłach na ulepszenia Greg odrzucił wysyłanie PDF-ów ze Skrótu „Pomysł”: lekcje i tak robi zrzutami ekranu, które składa w PDF na Macu (zapisane w MEMORY). Dalej bez zmian: czekam na PDF-y w `inbox/` projektu i listę przedmiotów.

## 2026-12-07 — materiały z claude.ai
- Z eksportu claude.ai: pytania z testu cząstkowego 1 (7/10) → `tests/`, notatki z 2 czatów → `notes/from-claude-ai/`; drugi test próbny 8/10. Szczegóły w MEMORY.
- Dalej bez zmian: PDF-y lekcji i lista przedmiotów od Grega.
## 2026-12-07 — powiązania z claude.ai
- Greg: lekcje to studia z administracji; „administrację już mamy w czatach”. Znaleziony dokument „Zbiór przepisów prawa administracyjnego” (aktualizowany w pon. 8:00) i aplikacja „Test kursowy OSP (515 pytań)” — podpięte w MEMORY jako źródło i wzór aplikacji.

## 2026-12-07 — start projektu
- Greg opisał przepływ: PDF lekcji → notatka → pomoc w testach próbnych → aplikacja testowa. Ankieta `/new-topic` (3 rundy).
- Przegląd danych: Verbis pusty; „Egzamin” 12.12 to coś innego; w iCloud tylko stare materiały (BHP, lotnicze). Sprawdzony odczyt .docx/.pptx narzędziami macOS.
- Utworzony folder projektu (`inbox/`, `lessons/`, `notes/`, `questions/`, `tests/`). Dalej: Greg wrzuca PDF-y i sprawdza listę przedmiotów.
- Za zgodą Grega: wpis „Sesja — start” 2027-01-15 w Kalendarzu Google (przypomnienie 14.01, 9:00).
