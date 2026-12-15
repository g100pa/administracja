# Status: Przygotowanie do sesji (study-prep)
_Ostatnia aktualizacja: 2026-12-15 (stary przedmiot rozdzielony na tematy)_

## Gdzie jesteśmy
**Materiały z platformy WSKZ pobrane (2026-12-14):** 50 PDF-ów w `lessons/t1…t8` (poza gitem) + tekst każdej strony (`.txt`) + slajdy JPEG. Przedmioty w aplikacji = 8 tematów (`subjects.json`). **Gotowe notatki wszystkich 17 lekcji: 1.1–8.2** (są też w aplikacji, od 1.2.0) (z pytaniami i fiszkami); w bazie też 10 pytań z grudniowego testu ZZL (t2) i 10 z testu finansów (t3, `source: "test"`). Pakiet: 214 pytań, 97 fiszek, 8 przedmiotów (2026-12-15: stary przedmiot „Notatki z claude.ai” rozdzielony na tematy 1, 5, 6, 8 — te same id, postęp zostaje; 3 zdublowane fiszki usunięte). Aplikacja na https://g100pa.github.io/administracja/: wgrana **1.1.0** (repozytorium czyste, 8 plików); lokalnie gotowa **1.2.0** — notatka lekcji w widoku lekcji (z pakietu, nie ze strony). Pytania z testów Grega (30) osobno od pytań z notatek (184).

## Następne kroki
1. **Claude — notatki z kolejnych lekcji, po 3–4 lekcje na czat.** Notatka z claude.ai `2026-10-20-…` = tło tematu 1 + **dobra administracja i etyka urzędnicza (część 8.2)**. Kolejność:
   ~~5.1–6.2~~ ✅ → ~~7.1–8.2~~ ✅ → 1.0 Wykład (10 prezentacji w `lessons/t1/`) — **Greg 2026-12-15: na razie nie trzeba**, nie proponować, aż sam wróci.
   Na lekcję: skrypt `lessons/t<N>/<N-M>-skrypt-*.txt` (czytaj bez stopki: `sed '/^=== s\./d' | tr -s ' \n' | grep -v -E "^[0-9]+$|Stan prawny|isap|sip.lex"`), prezentacje `-prez-` tylko przejrzyj, slajd JPEG w razie wątpliwości. Notatka ≤300 słów `notes/t<N>/<N-M>-<temat>.md` (wzór: 1.1), 8–10 pytań, 4–6 fiszek, `python3 tools/build_pack.py`, SendUserFile notatek. Wideo nie przetwarzamy.
2. **Greg (Mac, 1 min):** wgrać `app/app.js`, `app/app.css`, `app/sw.js` (1.2.0: notatki + komunikat przy złym pliku) na `github.com/g100pa/administracja/upload/main`; potem iPhone: Ustawienia → Wersja (1.2.0) → Wczytaj nowy pakiet (już z 8 przedmiotami). Albo: Greg łączy Claude in Chrome i Claude wgrywa sam.
3. **Greg:** wideo i testy na platformie; pytania z testów (zrzuty) → do bazy bez duplikatów (`source: "test"`).
4. Po tygodniu używania (ok. 2026-12-20): przegląd generalny aplikacji.

## Blokery / czekamy na

## Otwarte pytania
- Czy egzamin to jeden test z całego semestru, czy po tematach? Termin sesji: od 2027-01-15.
