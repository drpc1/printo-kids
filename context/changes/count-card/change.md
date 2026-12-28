---
change_id: count-card
title: Karta „Policz” (S-79)
status: impl_reviewed
created: 2026-12-27
updated: 2026-12-28
archived_at: null
---

## Notes

Slice S-79 (M-9, MS-06), bez issue na GitHubie. Karta do druku „Policz”: jedna strona A4, jedna sprawdzalna odpowiedź, poziomy, profil i postać przy poleceniu. Framing: `frame.md`. Zasady: PRD US-54, US-55, FR-067, FR-068, Business Logic „Karta „Policz””.

### Decyzje użytkowniczki, 2026-12-27

- Start: Poziom 1 i „Narysuj kropki”.
- Przełącznik „Kolory” jest, domyślnie wyłączony, nie układa nowej karty.
- „Takie same” na Poziomach 3–4 znaczy identyczne obrazki, także na Poziomie 4 (zastępuje sygnał „zależy od poziomu” z `frame.md`).
- Zdania poleceń jak na makiecie; wersja „Policz obrazki w rzędzie.” odrzucona.
- Polecenia po polsku zmienione po obejrzeniu na stagingu (użytkowniczka, 2026-12-28), każde jednym zdaniem: „Narysuj tyle kropek, ile jest obrazków.”, „Zakreśl, ile jest obrazków.”, „Wpisz, ile jest obrazków.”, „Wpisz, ile jest obrazków każdego rodzaju.”. Pozostałe języki bez zmian. Zastępują zdania z makiety.
- Wygląd makiety zaakceptowany po dodaniu wspólnej ramki przy zakreślaniu. Próby z dzieckiem jeszcze nie opisano (PRD Open Questions 33).

### Przyjęte przy pisaniu PRD, bez osobnego pytania

- Zmiana „Odpowiedzi” zostawia te same obrazki (komentarz w `mockup.mts`: „Obrazki leżą tak samo przy każdej odpowiedzi”).
- Na Poziomach 3–4 zapamiętana „Odpowiedź” zostaje w ustawieniach i wraca po powrocie na Poziom 1–2.
- Liczby na karcie: 2–5, 6–10, 4–10 i 11–20, bez powtórzeń, odczytane z makiety. Na Poziomie 1 wychodzą więc zawsze 2, 3, 4 i 5 w innej kolejności.
- Rodzaje na Poziomach 3–4 pochodzą z różnych kategorii ikon, jak na makiecie.
- Bez „Pokaż rozwiązanie”; umiejętność „Liczby”.

### Dla planu: czy obrazki się mieszczą

Pomiar 2026-12-27: rozrzucanie z `mockup.mts` na 60 ikonach „Który nie pasuje”; jedna próba to jedno losowe ułożenie całego pola.

- Poziom 1, 5 obrazków w rzędzie: najgorsza ikona (babeczka) udaje się w ok. 21% prób. Poziom 2, 10 obrazków: najgorsza w ok. 81%. Powtarzanie prób wystarcza.
- Poziom 3: 27 obrazków z makiety ok. 100%, największa suma (10 + 9 + 8 + 7 = 34) ok. 89%.
- Poziom 4: 45 obrazków z makiety ok. 100%, największa suma (20 + 19 + 18 = 57) ok. 64%, a dla części zestawów ikon 0 z 20 prób. Plan ma wybrać: limit sumy, układanie na siatce z przesunięciem albo mniejszy obrazek.

### Decyzje przy planowaniu, 2026-12-27

- Trzy fazy: logika, strona z językami, wydruk próbny (`plan.md`).
- S-79 bez issue na GitHubie; issue 722 bez zmian.
- Układanie: siatka z losowym przesuwaniem (`placement-check.mts`); reguły PRD bez zmian.
