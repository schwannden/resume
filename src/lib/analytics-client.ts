import {
  ANALYTICS_CONSENT_KEY,
  buildGtagConfig,
  isAnalyticsConsent,
  parseGaId,
  sanitizePageLocation,
  type AnalyticsConsent,
} from "./analytics"

interface AnalyticsWindow extends Window {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  __siteAnalyticsLoaded?: boolean
  doNotTrack?: string
}

interface PrivacyNavigator extends Navigator {
  globalPrivacyControl?: boolean
  msDoNotTrack?: string
}

// Private browsing can deny storage access; treat that as an unset preference.
export function readConsent(win: Window): string | undefined {
  try {
    return win.localStorage.getItem(ANALYTICS_CONSENT_KEY) ?? undefined
  } catch {
    return undefined
  }
}

export function writeConsent(win: Window, consent: AnalyticsConsent): void {
  try {
    win.localStorage.setItem(ANALYTICS_CONSENT_KEY, consent)
  } catch {
    // The choice still applies for this page view when storage is unavailable.
  }
}

export function hasPrivacySignal(win: Window): boolean {
  const navigatorLike = win.navigator as PrivacyNavigator
  if (navigatorLike.globalPrivacyControl === true) return true
  const dnt =
    navigatorLike.doNotTrack ??
    (win as AnalyticsWindow).doNotTrack ??
    navigatorLike.msDoNotTrack
  return dnt === "1" || dnt === "yes"
}

export function disableProvider(id: string, win: Window): void {
  ;(win as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true
}

export function loadAnalytics(
  id: string,
  win: Window = window,
  doc: Document = document
): void {
  const analyticsWindow = win as AnalyticsWindow
  ;(win as unknown as Record<string, unknown>)[`ga-disable-${id}`] = false
  if (analyticsWindow.__siteAnalyticsLoaded) return
  analyticsWindow.__siteAnalyticsLoaded = true
  analyticsWindow.dataLayer = analyticsWindow.dataLayer ?? []

  const gtag = function (..._args: unknown[]): void {
    // gtag.js consumes array-like entries exactly as the official snippet's arguments pushes do.
    // eslint-disable-next-line prefer-rest-params
    analyticsWindow.dataLayer!.push(arguments)
  }
  analyticsWindow.gtag = gtag

  const pageLocation = sanitizePageLocation(win.location.href)
  const pageReferrer = sanitizePageLocation(doc.referrer)
  gtag("js", new Date())
  gtag("config", id, buildGtagConfig(pageLocation, pageReferrer))

  gtag("event", "page_view", {
    page_title: doc.title,
    ...(pageLocation ? { page_location: pageLocation } : {}),
    ...(pageReferrer ? { page_referrer: pageReferrer } : {}),
  })

  const script = doc.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  doc.head.appendChild(script)
}

const initializedBanners = new WeakSet<HTMLElement>()

export function initAnalyticsConsent(
  doc: Document = document,
  win: Window = window
): void {
  const banner = doc.querySelector<HTMLElement>("[data-analytics-consent]")
  if (!banner || initializedBanners.has(banner)) return
  const id = parseGaId(banner.dataset.gaId)
  if (!id) return
  initializedBanners.add(banner)

  const settings = doc.querySelector<HTMLButtonElement>(
    "[data-analytics-settings]"
  )
  const accept = banner.querySelector<HTMLButtonElement>(
    "[data-analytics-accept]"
  )
  const decline = banner.querySelector<HTMLButtonElement>(
    "[data-analytics-decline]"
  )

  let reopened = false

  const showNotice = (visible: boolean): void => {
    banner.hidden = !visible
    if (settings) settings.hidden = visible
  }

  const decide = (consent: AnalyticsConsent): void => {
    reopened = false
    writeConsent(win, consent)
    showNotice(false)
    if (consent === "granted") loadAnalytics(id, win, doc)
    else disableProvider(id, win)
  }

  if (hasPrivacySignal(win)) {
    showNotice(false)
    if (settings) settings.hidden = true
    disableProvider(id, win)
    return
  }

  const stored = readConsent(win)
  if (isAnalyticsConsent(stored)) {
    showNotice(false)
    if (stored === "granted") loadAnalytics(id, win, doc)
    else disableProvider(id, win)
  } else {
    showNotice(true)
  }

  accept?.addEventListener("click", () => decide("granted"))
  decline?.addEventListener("click", () => decide("denied"))
  settings?.addEventListener("click", () => {
    reopened = true
    showNotice(true)
    accept?.focus()
  })
  doc.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape" && reopened && !banner.hidden) {
      reopened = false
      showNotice(false)
      settings?.focus()
    }
  })
}
