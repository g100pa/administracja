# Status: Przygotowanie do sesji (study-prep)
_Ostatnia aktualizacja: 2026-12-14 (wieczór, notatki 7.1–8.2)_

## Gdzie jesteśmy
**Materiały z platformy WSKZ pobrane (2026-12-14):** 50 PDF-ów w `lessons/t1…t8` (poza gitem) + tekst każdej strony (`.txt`) + slajdy JPEG. Przedmioty w aplikacji = 8 tematów (`subjects.json`). **Gotowe notatki wszystkich 18 lekcji: 1.1–8.2** (z pytaniami i fiszkami); w bazie też 10 pytań z grudniowego testu ZZL (t2) i 10 z testu finansów (t3, `source: "test"`). Pakiet: 214 pytań, 100 fiszek, 9 przedmiotów. Aplikacja **1.1.0** gotowa lokalnie (czeka na wgranie): pytania z testów Grega (30) osobno od pytań z notatek (184).

## Następne kroki
1. **Claude — notatki z kolejnych lekcji, po 3–4 lekcje na czat.** Notatka z claude.ai `2026-10-20-…` = tło tematu 1 + **dobra administracja i etyka urzędnicza (część 8.2)**. Kolejność:
   ~~5.1–6.2~~ ✅ → ~~7.1–8.2~~ ✅ → **dalej: 1.0 Wykład** (10 prezentacji w `lessons/t1/`, notatki zbiorcze; nowy czat).
   Na lekcję: skrypt `lessons/t<N>/<N-M>-skrypt-*.txt` (czytaj bez stopki: `sed '/^=== s\./d' | tr -s ' \n' | grep -v -E "^[0-9]+$|Stan prawny|isap|sip.lex"`), prezentacje `-prez-` tylko przejrzyj, slajd JPEG w razie wątpliwości. Notatka ≤300 słów `notes/t<N>/<N-M>-<temat>.md` (wzór: 1.1), 8–10 pytań, 4–6 fiszek, `python3 tools/build_pack.py`, SendUserFile notatek. Wideo nie przetwarzamy.
2. **Greg (Mac, 5 min):** repozytorium `administracja` na GitHub + wgranie `app/` → [docs/deploy.md](docs/deploy.md) (część A); potem iPhone: ikona, Wczytaj pytania z `pack/` (część B).
3. **Greg:** wideo i testy na platformie; pytania z testów (zrzuty) → do bazy bez duplikatów (`source: "test"`).
4. Później: stary przedmiot „Notatki z claude.ai” (`administracja`) rozdzielić na tematy, gdy będą notatki wszystkich lekcji.
5. Po tygodniu używania (ok. 2026-12-20): przegląd generalny aplikacji.

## Blokery / czekamy na
- **Pilne (2026-12-14):** publiczne repozytorium `g100pa/administracja` zawiera 53 pliki wgrane luzem: 12 PDF-ów i 15 tekstów lekcji WSKZ, pliki projektu (CLAUDE/STATUS/MEMORY/LOG.md), bazę pytań, narzędzia; aplikacja tam to stara 1.0.0, ikony nie w folderze. Rekomendacja: Greg usuwa repozytorium (pliki zostają w historii) i zakłada je od nowa tylko z zawartością `app/`.
- Wgranie aplikacji na GitHub (Greg).

## Otwarte pytania
- Czy egzamin to jeden test z całego semestru, czy po tematach? Termin sesji: od 2027-01-15.
