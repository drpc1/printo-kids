import { createConnectPlay, type ConnectDot, type ConnectPlayState } from "../connect-play/play.ts";
import { clockAnswerOf, type ClockCard } from "./card.ts";

/**
 * The rules of a "Zegar" card in the Połącz mode solved on screen (PRD US-49, Business Logic "Karty na ekranie"). The
 * line rules are the shared `connect-play` ones with the dials on the left and the digital clocks on the right, as on
 * paper; this file names them for the card and feeds them the card's answer. Odczytaj has its own rules in
 * `read-play.ts`; Dorysuj has no game. Nothing here is saved anywhere.
 */

export type ClockSide = "dial" | "digital";

/** A dot of the board: the dial or the digital clock of row `row`. */
export type ClockDot = ConnectDot<ClockSide>;

/** `links` holds, for every dial, the row of the digital clock its line goes to; `wrong` lists dials. */
export type ClockPlayState = ConnectPlayState<ClockSide>;

const rules = createConnectPlay<ClockSide>({ from: "dial", to: "digital" });

/** A new game on a Połącz card; any other mode has no game view. */
export function startPlay(card: ClockCard): ClockPlayState {
  if (card.mode !== "polacz") {
    throw new Error(`The clock game is for the Połącz mode, not ${card.mode}`);
  }
  return rules.start(card.times.length);
}

/** The dial whose line ends at `dot`, or `null` when the dot has no line or is off the board. */
export const linkedDial = rules.linkedFrom;

export const canErase = rules.canErase;

export const tapEraser = rules.tapEraser;

export const tapDot = rules.tapDot;

export function pressKey(state: ClockPlayState, card: ClockCard, key: string): ClockPlayState {
  return rules.pressKey(state, clockAnswerOf(card), key);
}

/** The check button is on for a card with a line from every dial that changed since the last check. */
export const canCheck = rules.canCheck;

export function checkPlay(state: ClockPlayState, card: ClockCard): ClockPlayState {
  return rules.checkPlay(state, clockAnswerOf(card));
}

export const playInProgress = rules.playInProgress;
