export const ANALYTICS_CONSENT_KEY = "site-analytics-consent"

export const GA_ID_PATTERN = /^G-[A-Z0-9]{6,16}$/

export type AnalyticsConsent = "granted" | "denied"

export function parseGaId(raw: string | undefined | null): string | null {
  const value = (raw ?? "").trim()
  return GA_ID_PATTERN.test(value) ? value : null
}

export function isAnalyticsConsent(value: unknown): value is AnalyticsConsent {
  return value === "granted" || value === "denied"
}

/**
 * Removes query strings and fragments so search terms, referrer parameters and
 * reading position never reach analytics.
 */
export function sanitizePageLocation(
  value: string | undefined | null
): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined
    return `${url.origin}${url.pathname}`
  } catch {
    return undefined
  }
}

export interface GtagConfig {
  send_page_view: false
  allow_google_signals: false
  allow_ad_personalization_signals: false
  cookie_flags: string
  page_location?: string
  page_referrer?: string
}

export function buildGtagConfig(
  pageLocation?: string,
  pageReferrer?: string
): GtagConfig {
  return {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_flags: "SameSite=Lax;Secure",
    ...(pageLocation ? { page_location: pageLocation } : {}),
    ...(pageReferrer ? { page_referrer: pageReferrer } : {}),
  }
}
