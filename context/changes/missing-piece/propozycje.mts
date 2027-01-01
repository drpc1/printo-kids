// Propozycje z przeglądu rysunków w sesji 1b (wyciecia-2.png). To nie są decyzje: rysunek przechodzi do SKIPPED w
// miary.mts dopiero, gdy użytkowniczka go skreśli. Same dane.
export interface Suspect {
  pictureId: string;
  what: string;
  proposal: "pomijamy" | "zostaje";
  /** Wycinek do zbliżenia, w ułamkach kwadratu obrazka: lewy brzeg, góra, bok. */
  zoom: [left: number, top: number, side: number];
}

export const PROPOSALS: readonly Suspect[] = [
  { pictureId: "parasole-7", what: "białe schodkowe łaty na kloszu", proposal: "pomijamy", zoom: [0.25, 0.12, 0.42] },
  { pictureId: "auta-8", what: "białe łaty na drzwiach i burcie", proposal: "pomijamy", zoom: [0.28, 0.45, 0.45] },
  { pictureId: "ryby-tropikalne-7", what: "łaty na białym brzuchu", proposal: "pomijamy", zoom: [0.22, 0.42, 0.45] },
  { pictureId: "sport-1", what: "ziarniste szare plamy", proposal: "pomijamy", zoom: [0.5, 0.5, 0.45] },
  { pictureId: "sport-7", what: "ziarnista plama na główce", proposal: "pomijamy", zoom: [0, 0.6, 0.4] },
  { pictureId: "szkola-2", what: "poszarpana etykieta i brzeg kartek", proposal: "pomijamy", zoom: [0.22, 0.12, 0.5] },
  { pictureId: "szkola-5", what: "poszarpane ostrza", proposal: "pomijamy", zoom: [0.4, 0.1, 0.5] },
  { pictureId: "instrumenty-3", what: "nieczytelne klapki", proposal: "pomijamy", zoom: [0.2, 0.18, 0.45] },
  { pictureId: "plaza-6", what: "zamazana buzia na słońcu, napis", proposal: "pomijamy", zoom: [0.3, 0.27, 0.4] },
  {
    pictureId: "zwierzeta-farma-2-3",
    what: "mały zawijas między nogami",
    proposal: "zostaje",
    zoom: [0.38, 0.55, 0.3],
  },
  { pictureId: "sport-2", what: "nierówna owijka", proposal: "zostaje", zoom: [0, 0.62, 0.35] },
  { pictureId: "sport-4", what: "drobne kropki przy sznurówkach", proposal: "zostaje", zoom: [0.4, 0.05, 0.4] },
  { pictureId: "zwierzeta-farma-5", what: "miękki kontur", proposal: "zostaje", zoom: [0.1, 0, 0.45] },
  { pictureId: "szkola-6", what: "miękki kontur", proposal: "zostaje", zoom: [0.3, 0, 0.4] },
  { pictureId: "plaza-1", what: "miękki kontur", proposal: "zostaje", zoom: [0.3, 0, 0.45] },
  { pictureId: "zwierzeta-farma-8", what: "miękki kontur", proposal: "zostaje", zoom: [0, 0.3, 0.45] },
  { pictureId: "meble-8", what: "miękki kontur", proposal: "zostaje", zoom: [0.1, 0, 0.45] },
  { pictureId: "plaza-2", what: "miękki kontur", proposal: "zostaje", zoom: [0, 0, 0.45] },
];

export const PROPOSED_SKIPS = new Set(PROPOSALS.filter((s) => s.proposal === "pomijamy").map((s) => s.pictureId));
