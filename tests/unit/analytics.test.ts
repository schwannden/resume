import { describe, expect, test } from "vitest"
import {
  ANALYTICS_CONSENT_KEY,
  buildGtagConfig,
  isAnalyticsConsent,
  parseGaId,
  sanitizePageLocation,
} from "../../src/lib/analytics"
import {
  disableProvider,
  hasPrivacySignal,
  initAnalyticsConsent,
  loadAnalytics,
  readConsent,
  writeConsent,
} from "../../src/lib/analytics-client"

interface FakeOptions {
  href?: string
  referrer?: string
}

function makeEnv(options: FakeOptions = {}) {
  const state = {
    storage: new Map<string, string>(),
    appended: [] as { async?: boolean; src?: string }[],
  }
  const doc = {
    title: "Speaking & Publications — Schwannden Kuo",
    referrer: options.referrer ?? "",
    createElement: () => ({}),
    head: {
      appendChild: (element: unknown) =>
        state.appended.push(element as { async?: boolean; src?: string }),
    },
  } as unknown as Document
  const win = {
    location: {
      href:
        options.href ?? "https://resume.schwannden.com/speaking/?q=secret#frag",
    },
    localStorage: {
      getItem: (key: string) => state.storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        state.storage.set(key, value)
      },
    },
  } as unknown as Window
  return { doc, win, state }
}

function dataLayerEntries(win: Window): unknown[][] {
  const dataLayer = (win as unknown as { dataLayer?: unknown[] }).dataLayer!
  return dataLayer.map((entry) => Array.from(entry as ArrayLike<unknown>))
}

describe("analytics helpers", () => {
  test("accepts only a trimmed GA4 measurement id", () => {
    expect(parseGaId("G-ABCDEF12")).toBe("G-ABCDEF12")
    expect(parseGaId("  G-HSZW1ZTDQN  ")).toBe("G-HSZW1ZTDQN")
    expect(parseGaId("G-abc123")).toBeNull()
    expect(parseGaId("UA-12345-1")).toBeNull()
    expect(parseGaId("G-AB")).toBeNull()
    expect(parseGaId("")).toBeNull()
    expect(parseGaId(undefined)).toBeNull()
  })

  test("strips query strings and fragments from reported locations", () => {
    expect(
      sanitizePageLocation(
        "https://resume.schwannden.com/speaking/?q=secret#frag"
      )
    ).toBe("https://resume.schwannden.com/speaking/")
    expect(sanitizePageLocation("http://site.test/")).toBe("http://site.test/")
    expect(sanitizePageLocation("javascript:alert(1)")).toBeUndefined()
    expect(sanitizePageLocation("not a url")).toBeUndefined()
    expect(sanitizePageLocation("")).toBeUndefined()
    expect(sanitizePageLocation(undefined)).toBeUndefined()
  })

  test("disables Google signals and ad personalization with hardened cookies", () => {
    expect(buildGtagConfig()).toEqual({
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_flags: "SameSite=Lax;Secure",
    })
    expect(isAnalyticsConsent("granted")).toBe(true)
    expect(isAnalyticsConsent("denied")).toBe(true)
    expect(isAnalyticsConsent("yes")).toBe(false)
    expect(isAnalyticsConsent(undefined)).toBe(false)
  })

  test("detects Global Privacy Control and Do Not Track", () => {
    expect(
      hasPrivacySignal({
        navigator: { globalPrivacyControl: true },
      } as unknown as Window)
    ).toBe(true)
    expect(
      hasPrivacySignal({ navigator: { doNotTrack: "1" } } as unknown as Window)
    ).toBe(true)
    expect(
      hasPrivacySignal({
        navigator: { msDoNotTrack: "yes" },
      } as unknown as Window)
    ).toBe(true)
    expect(
      hasPrivacySignal({ navigator: { doNotTrack: "0" } } as unknown as Window)
    ).toBe(false)
    expect(hasPrivacySignal({ navigator: {} } as unknown as Window)).toBe(false)
  })

  test("reads and writes consent without failing when storage is unavailable", () => {
    const env = makeEnv()
    expect(readConsent(env.win)).toBeUndefined()
    writeConsent(env.win, "granted")
    expect(env.state.storage.get(ANALYTICS_CONSENT_KEY)).toBe("granted")
    expect(readConsent(env.win)).toBe("granted")
    const blocked = {
      localStorage: {
        getItem: () => {
          throw new Error("denied")
        },
        setItem: () => {
          throw new Error("denied")
        },
      },
    } as unknown as Window
    expect(readConsent(blocked)).toBeUndefined()
    expect(() => writeConsent(blocked, "denied")).not.toThrow()
  })

  test("loads gtag once with a single sanitized page_view", () => {
    const env = makeEnv({
      href: "https://resume.schwannden.com/speaking/?q=secret#frag",
      referrer: "https://ref.test/notes?token=abc#section",
    })
    disableProvider("G-TEST1234", env.win)
    loadAnalytics("G-TEST1234", env.win, env.doc)
    loadAnalytics("G-TEST1234", env.win, env.doc)

    expect(env.state.appended).toEqual([
      {
        async: true,
        src: "https://www.googletagmanager.com/gtag/js?id=G-TEST1234",
      },
    ])
    expect(
      (env.win as unknown as Record<string, unknown>)["ga-disable-G-TEST1234"]
    ).toBe(false)
    const entries = dataLayerEntries(env.win)
    expect(entries).toHaveLength(3)
    expect(entries[0]?.[0]).toBe("js")
    expect(entries[0]?.[1]).toBeInstanceOf(Date)
    expect(entries[1]).toEqual([
      "config",
      "G-TEST1234",
      buildGtagConfig(
        sanitizePageLocation(
          "https://resume.schwannden.com/speaking/?q=secret#frag"
        ),
        sanitizePageLocation("https://ref.test/notes?token=abc#section")
      ),
    ])
    expect(entries[2]).toEqual([
      "event",
      "page_view",
      {
        page_title: "Speaking & Publications — Schwannden Kuo",
        page_location: "https://resume.schwannden.com/speaking/",
        page_referrer: "https://ref.test/notes",
      },
    ])
    expect(
      (env.win as unknown as { __siteAnalyticsLoaded?: boolean })
        .__siteAnalyticsLoaded
    ).toBe(true)
  })

  test("omits page_location and page_referrer when they cannot be sanitized", () => {
    const env = makeEnv({ href: "not a url", referrer: "javascript:alert(1)" })
    loadAnalytics("G-TEST1234", env.win, env.doc)
    const entries = dataLayerEntries(env.win)
    const view = entries.find(
      (entry) => entry[0] === "event" && entry[1] === "page_view"
    )
    expect(view?.[2]).toEqual({
      page_title: "Speaking & Publications — Schwannden Kuo",
    })
    const config = entries.find((entry) => entry[0] === "config")
    expect(config?.[2]).toEqual(buildGtagConfig())
  })
})

interface ConsentOptions {
  gaId?: string
  stored?: string
  gpc?: boolean
  dnt?: string
}

function makeConsentEnv(options: ConsentOptions = {}) {
  const state: {
    storage: Map<string, string>
    appended: { async?: boolean; src?: string }[]
    accept?: () => void
    decline?: () => void
    settingsClick?: () => void
    settingsFocused?: boolean
    keydown?: (event: KeyboardEvent) => void
    focused?: boolean
  } = { storage: new Map(), appended: [] }
  if (options.stored !== undefined) {
    state.storage.set(ANALYTICS_CONSENT_KEY, options.stored)
  }
  const accept = {
    focus: () => {
      state.focused = true
    },
    addEventListener: (_type: string, listener: () => void) => {
      state.accept = listener
    },
  }
  const decline = {
    addEventListener: (_type: string, listener: () => void) => {
      state.decline = listener
    },
  }
  const settings = {
    hidden: true,
    focus: () => {
      state.settingsFocused = true
    },
    addEventListener: (_type: string, listener: () => void) => {
      state.settingsClick = listener
    },
  }
  const banner = {
    hidden: true,
    dataset: { gaId: options.gaId ?? "G-TEST1234" },
    querySelector: (selector: string) =>
      selector === "[data-analytics-accept]" ? accept : decline,
  }
  const doc = {
    title: "Résumé",
    referrer: "",
    querySelector: (selector: string) =>
      selector === "[data-analytics-consent]"
        ? banner
        : selector === "[data-analytics-settings]"
          ? settings
          : null,
    addEventListener: (
      type: string,
      listener: (event: KeyboardEvent) => void
    ) => {
      if (type === "keydown") state.keydown = listener
    },
    createElement: () => ({}),
    head: {
      appendChild: (element: { async?: boolean; src?: string }) =>
        state.appended.push(element),
    },
  } as unknown as Document
  const win = {
    location: { href: "https://resume.schwannden.com/?q=secret#frag" },
    navigator: {
      globalPrivacyControl: options.gpc,
      doNotTrack: options.dnt,
    },
    localStorage: {
      getItem: (key: string) => state.storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        state.storage.set(key, value)
      },
    },
  } as unknown as Window
  return { banner, settings, doc, win, state }
}

describe("initAnalyticsConsent", () => {
  test("shows the notice and loads nothing before a decision", () => {
    const env = makeConsentEnv()
    initAnalyticsConsent(env.doc, env.win)
    expect(env.banner.hidden).toBe(false)
    expect(env.settings.hidden).toBe(true)
    expect(env.state.appended).toEqual([])
    expect(resolveConsent(env.win)).toBeUndefined()
  })

  test("loads after acceptance and remembers the decision", () => {
    const env = makeConsentEnv()
    initAnalyticsConsent(env.doc, env.win)
    env.state.accept?.()
    expect(env.banner.hidden).toBe(true)
    expect(env.settings.hidden).toBe(false)
    expect(resolveConsent(env.win)).toBe("granted")
    expect(env.state.appended).toHaveLength(1)
  })

  test("never loads after decline and disables the provider", () => {
    const env = makeConsentEnv()
    initAnalyticsConsent(env.doc, env.win)
    env.state.decline?.()
    expect(env.banner.hidden).toBe(true)
    expect(env.settings.hidden).toBe(false)
    expect(resolveConsent(env.win)).toBe("denied")
    expect(env.state.appended).toEqual([])
    expect(disableFlag(env.win)).toBe(true)
  })

  test("reopens settings and applies a changed decision", () => {
    const env = makeConsentEnv()
    initAnalyticsConsent(env.doc, env.win)
    env.state.decline?.()
    env.state.settingsClick?.()
    expect(env.banner.hidden).toBe(false)
    expect(env.settings.hidden).toBe(true)
    expect(env.state.focused).toBe(true)

    env.state.accept?.()
    expect(env.banner.hidden).toBe(true)
    expect(env.settings.hidden).toBe(false)
    expect(resolveConsent(env.win)).toBe("granted")
    expect(env.state.appended).toHaveLength(1)
    expect(disableFlag(env.win)).toBe(false)

    env.state.settingsClick?.()
    env.state.decline?.()
    expect(resolveConsent(env.win)).toBe("denied")
    expect(env.state.appended).toHaveLength(1)
    expect(disableFlag(env.win)).toBe(true)
  })

  test("dismisses the reopened notice with Escape without changing the decision", () => {
    const env = makeConsentEnv()
    initAnalyticsConsent(env.doc, env.win)
    env.state.decline?.()
    env.state.settingsClick?.()
    expect(env.banner.hidden).toBe(false)
    expect(env.settings.hidden).toBe(true)

    env.state.keydown?.({ key: "Escape" } as KeyboardEvent)
    expect(env.banner.hidden).toBe(true)
    expect(env.settings.hidden).toBe(false)
    expect(env.state.settingsFocused).toBe(true)
    expect(resolveConsent(env.win)).toBe("denied")
    expect(env.state.appended).toEqual([])
    expect(disableFlag(env.win)).toBe(true)

    const firstVisit = makeConsentEnv()
    initAnalyticsConsent(firstVisit.doc, firstVisit.win)
    firstVisit.state.keydown?.({ key: "Escape" } as KeyboardEvent)
    expect(firstVisit.banner.hidden).toBe(false)
  })

  test("honours a stored decision on later page views", () => {
    const granted = makeConsentEnv({ stored: "granted" })
    initAnalyticsConsent(granted.doc, granted.win)
    expect(granted.banner.hidden).toBe(true)
    expect(granted.settings.hidden).toBe(false)
    expect(granted.state.appended).toHaveLength(1)

    const denied = makeConsentEnv({ stored: "denied" })
    initAnalyticsConsent(denied.doc, denied.win)
    expect(denied.banner.hidden).toBe(true)
    expect(denied.settings.hidden).toBe(false)
    expect(denied.state.appended).toEqual([])
    expect(disableFlag(denied.win)).toBe(true)
  })

  test("privacy signals override stored consent and hide the controls", () => {
    for (const options of [{ gpc: true }, { dnt: "1" }] as ConsentOptions[]) {
      const env = makeConsentEnv({ ...options, stored: "granted" })
      initAnalyticsConsent(env.doc, env.win)
      expect(env.banner.hidden).toBe(true)
      expect(env.settings.hidden).toBe(true)
      expect(env.state.appended).toEqual([])
      expect(disableFlag(env.win)).toBe(true)
    }
  })

  test("ignores an invalid measurement id", () => {
    const env = makeConsentEnv({ gaId: "not-a-ga-id" })
    initAnalyticsConsent(env.doc, env.win)
    expect(env.banner.hidden).toBe(true)
    expect(env.settings.hidden).toBe(true)
    expect(env.state.appended).toEqual([])
  })
})

function resolveConsent(win: Window): string | undefined {
  return readConsent(win)
}

function disableFlag(win: Window): unknown {
  return (win as unknown as Record<string, unknown>)["ga-disable-G-TEST1234"]
}
