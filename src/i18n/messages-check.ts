import { messageForms, messageParams, pluralCategories, type Dictionary, type Message } from "./message.ts";

export type DictionaryProblemKind =
  "missing" | "extra" | "empty" | "shape" | "params" | "plural-form-missing" | "plural-form-extra";

export interface DictionaryProblem {
  readonly key: string;
  readonly kind: DictionaryProblemKind;
  readonly detail?: string;
}

// What is wrong with `candidate` (a dictionary for language `tag`) against the source dictionary:
// a missing or extra key, an empty text, a plain text where the source has plural forms (or the reverse),
// a form whose {params} differ from the source's, or plural forms that Intl.PluralRules of `tag` needs or never picks.
// An empty list means the dictionary is complete. The type of Messages guards the keys of en.ts;
// this guards everything else, and any dictionary the type does not see.
export function dictionaryProblems(source: Dictionary, candidate: Dictionary, tag: string): DictionaryProblem[] {
  const problems: DictionaryProblem[] = [];
  for (const key of Object.keys(source)) {
    if (!Object.hasOwn(candidate, key)) problems.push({ key, kind: "missing" });
  }
  for (const key of Object.keys(candidate)) {
    if (!Object.hasOwn(source, key)) {
      problems.push({ key, kind: "extra" });
      continue;
    }
    problems.push(...messageProblems(key, source[key], candidate[key], tag));
  }
  return problems;
}

function messageProblems(key: string, source: Message, candidate: Message, tag: string): DictionaryProblem[] {
  const problems: DictionaryProblem[] = [];
  if (typeof source !== typeof candidate) {
    problems.push({ key, kind: "shape", detail: typeof candidate === "string" ? "plain text" : "plural forms" });
  }
  if (messageForms(candidate).some((text) => text.trim() === "")) problems.push({ key, kind: "empty" });

  const expected = sortedParams(messageForms(source).flatMap((text) => [...messageParams(text)]));
  for (const text of messageForms(candidate)) {
    const actual = sortedParams([...messageParams(text)]);
    if (actual !== expected) {
      problems.push({ key, kind: "params", detail: `${text} has {${actual}}, expected {${expected}}` });
    }
  }

  if (typeof candidate !== "string") {
    const needed = pluralCategories(tag);
    for (const category of needed) {
      if (!Object.hasOwn(candidate, category)) problems.push({ key, kind: "plural-form-missing", detail: category });
    }
    for (const category of Object.keys(candidate)) {
      if (!needed.some((need) => need === category)) {
        problems.push({ key, kind: "plural-form-extra", detail: category });
      }
    }
  }
  return problems;
}

function sortedParams(names: readonly string[]): string {
  return [...new Set(names)].sort().join(",");
}
