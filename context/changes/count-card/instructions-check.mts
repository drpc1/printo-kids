// Pomiar do planu S-79: czy proponowane polecenia mieszczą się w dymku i bez postaci. Nie jest kodem produktu.
// Uruchom z katalogu repo: node --experimental-strip-types context/changes/count-card/instructions-check.mts
import { CHARACTER_CHOICES } from "../../../src/lib/sheet/character.ts";
import { layoutPlainInstruction } from "../../../src/lib/sheet/plain-instruction.ts";
import { estimatedTextWidth, layoutSpeechBand } from "../../../src/lib/sheet/speech.ts";

const TEXTS = {
  pl: [
    "Policz obrazki. Narysuj tyle samo kropek.",
    "Policz obrazki. Zakreśl, ile ich jest.",
    "Policz obrazki. Wpisz, ile ich jest.",
    "Policz takie same obrazki. Wpisz, ile ich jest.",
  ],
  en: [
    "Count the pictures. Draw the same number of dots.",
    "Count the pictures. Circle how many there are.",
    "Count the pictures. Write how many there are.",
    "Count the matching pictures. Write how many there are.",
  ],
  de: [
    "Zähle die Bilder. Male genauso viele Punkte.",
    "Zähle die Bilder. Kreise die richtige Zahl ein.",
    "Zähle die Bilder. Schreibe die Anzahl auf.",
    "Zähle die gleichen Bilder. Schreibe die Anzahl auf.",
  ],
  es: [
    "Cuenta los dibujos. Dibuja el mismo número de puntos.",
    "Cuenta los dibujos. Rodea cuántos hay.",
    "Cuenta los dibujos. Escribe cuántos hay.",
    "Cuenta los dibujos iguales. Escribe cuántos hay.",
  ],
};

for (const [language, texts] of Object.entries(TEXTS)) {
  for (const text of texts) {
    let smallest = Infinity;
    let spare = Infinity;
    for (const { contentLeft, contentRight } of CHARACTER_CHOICES.filter((c) => "contentLeft" in c)) {
      const { lines, maxWidth } = layoutSpeechBand({
        pageWidth: 210,
        inset: 10,
        top: 10,
        text,
        contentLeft,
        contentRight,
      }).text;
      for (const line of lines) {
        smallest = Math.min(smallest, line.size);
        spare = Math.min(spare, maxWidth - estimatedTextWidth(line.text, line.size));
      }
    }
    let plain: string;
    try {
      plain = `${layoutPlainInstruction({ text, size: 7, pageWidth: 210, inset: 10 }).lines.length} linie`;
    } catch (error) {
      plain = `nie mieści się: ${(error as Error).message}`;
    }
    console.log(`${language} dymek ${smallest} mm, zapas ${spare.toFixed(1)}; bez postaci ${plain} | ${text}`);
  }
}
