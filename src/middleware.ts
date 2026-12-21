import { defineMiddleware } from "astro:middleware";
import { env } from "cloudflare:workers";
import { availableLanguages, DEFAULT_LANGUAGE } from "@/i18n/languages";
import { parseLanguagePath } from "@/lib/language-route";
import { robotsHeader } from "@/lib/robots";

export const onRequest = defineMiddleware(async (context, next) => {
  // Astro runs this again on its error path, so a language that is not found must give the same result each time:
  // no rewrite, and Astro renders its 404 page because no page matches /en/….
  const route = parseLanguagePath(context.url.pathname, availableLanguages(context.url.hostname));
  const prefixed = !("notFound" in route) && route.prefixed;
  context.locals.language = "notFound" in route ? DEFAULT_LANGUAGE : route.language;
  context.locals.languagePrefixed = prefixed;
  // The rewrite keeps the locals and does not run this middleware again.
  const response = await (prefixed ? next(route.rest + context.url.search) : next());
  const value = robotsHeader(typeof env.ENVIRONMENT === "string" ? env.ENVIRONMENT : undefined);
  if (value) response.headers.set("X-Robots-Tag", value);
  return response;
});
