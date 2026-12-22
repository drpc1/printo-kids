// One text of a dictionary: a plain string, or plural forms chosen by Intl.PluralRules of the language tag.
// "other" is required because every language has it; the test of completeness requires the rest per tag.
export type PluralForms = Readonly<Partial<Record<Intl.LDMLPluralRule, string>>> & { readonly other: string };

export type Message = string | PluralForms;

export type Dictionary = Readonly<Record<string, Message>>;

// The shape another language must give a source dictionary (or one of its area modules): the same keys, a plain
// text where the source has one and plural forms where it has them.
export type Translation<Source extends Dictionary> = {
  readonly [K in keyof Source]: Source[K] extends string ? string : PluralForms;
};

// A plural message picks its form by the parameter "count".
export type MessageParams = Readonly<Record<string, string | number>>;

// Names of the {name} parameters in a literal text, or in every form of a literal plural text.
type ParamNames<Text> = Text extends `${string}{${infer Name}}${infer Rest}` ? Name | ParamNames<Rest> : never;

type TextsOf<M> = M extends string ? M : M[keyof M];

// The parameters a caller must pass for message M: none for a text without parameters, otherwise each name
// (count as a number), so a forgotten parameter is a type error and never a page that fails to render.
export type MessageArgs<M> = [ParamNames<TextsOf<M>>] extends [never]
  ? [params?: undefined]
  : [params: { readonly [Name in ParamNames<TextsOf<M>>]: Name extends "count" ? number : string | number }];

const PARAM = /\{(\w+)\}/g;

const pluralRules = new Map<string, Intl.PluralRules>();

function pluralRulesFor(tag: string): Intl.PluralRules {
  let rules = pluralRules.get(tag);
  if (rules === undefined) {
    rules = new Intl.PluralRules(tag);
    pluralRules.set(tag, rules);
  }
  return rules;
}

export function pluralCategories(tag: string): readonly Intl.LDMLPluralRule[] {
  return pluralRulesFor(tag).resolvedOptions().pluralCategories;
}

export function messageForms(message: Message): readonly string[] {
  return typeof message === "string" ? [message] : Object.values(message);
}

export function messageParams(text: string): ReadonlySet<string> {
  return new Set(Array.from(text.matchAll(PARAM), (match) => match[1]));
}

// The message under `key`; a key the dictionary does not have (one built from an id at run time) throws naming it.
export function messageOf(dictionary: Dictionary, key: string): Message {
  if (!Object.hasOwn(dictionary, key)) throw new Error(`Unknown message key: ${key}`);
  return dictionary[key];
}

export function formatMessage(tag: string, message: Message, params: MessageParams = {}): string {
  const text = typeof message === "string" ? message : pluralForm(tag, message, params);
  return text.replace(PARAM, (_placeholder, name: string) => {
    if (!Object.hasOwn(params, name)) throw new Error(`Missing message parameter {${name}}`);
    return String(params[name]);
  });
}

function pluralForm(tag: string, forms: PluralForms, params: MessageParams): string {
  const count = params.count;
  if (typeof count !== "number") throw new Error("A plural message needs a numeric parameter {count}");
  return forms[pluralRulesFor(tag).select(count)] ?? forms.other;
}
