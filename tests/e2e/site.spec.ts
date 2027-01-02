import { readFile, readdir } from "node:fs/promises"
import { expect, test, type Page } from "@playwright/test"
import { siteConfig } from "../../resume.config"

const gaId = process.env.NEXT_PUBLIC_GA_ID

async function dataLayerEntries(page: Page) {
  return page.evaluate(() => {
    const dataLayer =
      (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? []
    return dataLayer.map((entry) => Array.from(entry as ArrayLike<unknown>))
  })
}

function trackExternal(page: Page, baseURL: string) {
  const origin = new URL(baseURL).origin
  const external: string[] = []
  page.on("request", (request) => {
    const url = new URL(request.url())
    if (url.origin !== origin) external.push(url.href)
  })
  return external
}

const pageAnchors = {
  "/": [
    "profile",
    "summary",
    "experience",
    "speaking",
    "skills",
    "publications",
    "contributions",
    "education",
    "contact",
  ],
  "/speaking/": [
    "overview",
    "engagements",
    "publications",
    "english-proficiency",
    "contact",
  ],
  "/contributions/": [
    "overview",
    "projects",
    "github-contributions",
    "contact",
  ],
} as const

test.beforeEach(async ({ context, baseURL }) => {
  await context.route("**/*", (route) =>
    new URL(route.request().url()).origin === baseURL
      ? route.continue()
      : route.abort()
  )
})

test("permanent slash redirects preserve the query string", async ({
  request,
}) => {
  for (const path of ["/resume", "/speaking", "/contributions"]) {
    for (const query of ["", "?source=test&name=a%2Fb&name=c+d"]) {
      const res = await request.get(path + query, { maxRedirects: 0 })
      expect(res.status(), path + query).toBe(301)
      expect(res.headers().location).toBe(path + "/" + query)
    }
  }
})

test("static files and missing pages", async ({ request, page }) => {
  const exported = await readdir("out", { recursive: true })
  expect(exported.filter((file) => /(^|\/)\./.test(file))).toEqual([])

  const files = {
    "/resume.md": "text/markdown",
    "/llms.txt": "text/plain",
    "/llms-full.txt": "text/plain",
    "/robots.txt": "text/plain",
    "/sitemap.xml": "application/xml",
    "/preview.png": "image/png",
    "/favicon.png": "image/png",
    "/favicon-16.png": "image/png",
  }
  for (const [path, mime] of Object.entries(files)) {
    const res = await request.get(path, { maxRedirects: 0 })
    expect(res.status(), path).toBe(200)
    expect(res.headers()["content-type"].split(";")[0]).toBe(mime)
    const body = await res.body()
    expect(body.length).toBeGreaterThan(0)
    expect(body.equals(await readFile("out" + path)), path).toBe(true)
  }
  const markdown = await readFile("out/resume.md", "utf8")
  expect(markdown).toContain("# " + siteConfig.name)
  expect(await readFile("out/llms-full.txt", "utf8")).toBe(markdown)
  expect(await readFile("out/llms.txt", "utf8")).toContain(
    siteConfig.url + "/resume.md"
  )

  const missing = await page.goto("/missing/page/")
  expect(missing?.status()).toBe(404)
  await expect(
    page.getByRole("heading", { name: "Page Not Found" })
  ).toBeVisible()

  const alias = await request.get("/resume/", { maxRedirects: 0 })
  expect(alias.status()).toBe(200)
  await page.goto("/resume/")
  await expect(page).toHaveURL("/")
})

for (const [path, heading] of Object.entries({
  "/": siteConfig.name,
  "/speaking/": "Speaking & Publications",
  "/contributions/": "Open Source Community",
})) {
  test("export " + path, async ({ page }, info) => {
    const loaded = new Set<string>()
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("response", (res) => {
      if (res.url().includes("/_next/static/")) {
        if (!res.ok()) errors.push(res.url())
        loaded.add(res.request().resourceType())
      }
    })
    const res = await page.goto(path)
    expect(res?.status()).toBe(200)
    if (path === "/") {
      expect(res?.headers()["cache-control"]).toBe("no-transform")
      const html = await res?.text()
      expect(html).toContain(siteConfig.social.email)
      expect(html).not.toContain("data-cfemail")
      await expect(page.locator("main")).toContainText(siteConfig.social.email)
    } else {
      expect(res?.headers()["cache-control"] ?? "").not.toContain(
        "no-transform"
      )
    }
    await expect(page).toHaveURL(path)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading)
    await expect(page.locator('link[rel="shortcut icon"]')).toHaveAttribute(
      "href",
      "/favicon.png"
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      siteConfig.url + path
    )
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      siteConfig.url + "/"
    )
    await expect(page.locator("html")).toHaveClass(/font-size-normal/)
    expect(loaded).toContain("stylesheet")
    expect(loaded).toContain("script")

    if (gaId) {
      await expect(page.locator("[data-analytics-consent]")).toBeVisible()
      await expect(page.locator("[data-analytics-settings]")).toBeHidden()
    } else {
      await expect(page.locator("[data-analytics-consent]")).toHaveCount(0)
      await expect(page.locator("[data-analytics-settings]")).toHaveCount(0)
    }
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0)
    expect(await dataLayerEntries(page)).toEqual([])
    await page.screenshot({ path: info.outputPath("page.png"), fullPage: true })
    expect(errors).toEqual([])
  })
}

test("keyboard navigation and saved accessibility settings", async ({
  page,
  isMobile,
}) => {
  await page.goto("/")
  const html = page.locator("html")
  await expect(html).toHaveClass(/font-size-normal/)
  const settings = page.getByRole("button", {
    name: "Open accessibility settings",
  })
  await settings.press("Enter")
  await expect(page.getByRole("button", { name: "Light" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("button", { name: "Light" })).toHaveCount(0)
  await expect(settings).toBeFocused()
  await settings.press("Enter")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("button", { name: "Light" })).toBeFocused()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Enter")
  await expect(html).toHaveClass(/\bdark\b/)

  await settings.press("Space")
  await page.getByRole("button", { name: "Large", exact: true }).press("Enter")
  await expect(html).toHaveClass(/font-size-large/)
  await page.reload()
  await expect(html).toHaveClass(/font-size-large/)
  await expect(html).toHaveClass(/\bdark\b/)
  await expect(page.locator("h1")).toHaveCSS("font-size", "45px")

  if (isMobile) {
    const menu = page.getByRole("button", { name: "Open navigation menu" })
    await menu.press("Enter")
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(menu).toBeFocused()
    await menu.press("Enter")
  }
  const navigation = page.getByRole(isMobile ? "dialog" : "navigation")
  await navigation.getByRole("link", { name: /^Speaking/ }).press("Enter")
  await expect(page).toHaveURL("/speaking/")
  await expect(page.locator("h1")).toHaveText("Speaking & Publications")
})

test("skip link is the first focusable control and moves focus to main", async ({
  page,
}) => {
  for (const path of [...Object.keys(pageAnchors), "/missing/page/"]) {
    await page.goto(path)
    await page.keyboard.press("Tab")
    const skip = page.getByRole("link", { name: "Skip to content" })
    await expect(skip, path).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(page.locator("main"), path).toBeFocused()
    await expect(page).toHaveURL(
      (url) => url.pathname === path && url.hash === "#main-content"
    )
  }
})

test("pages expose stable section anchors that deep links reach", async ({
  page,
}) => {
  for (const [path, ids] of Object.entries(pageAnchors)) {
    await page.goto(path)
    const state = await page.evaluate(
      (anchors) => {
        const allIds = [...document.querySelectorAll("[id]")].map((el) => el.id)
        return {
          duplicates: allIds.filter(
            (id, index) => allIds.indexOf(id) !== index
          ),
          main: document.querySelectorAll("main#main-content").length,
          sections: anchors.map((id) => {
            const matches = document.querySelectorAll(`#${id}`)
            return { id, count: matches.length, tag: matches[0]?.tagName }
          }),
          hashTargets: [...document.querySelectorAll('a[href^="#"]')].map(
            (link) => link.getAttribute("href")!.slice(1)
          ),
          existing: allIds,
        }
      },
      [...ids]
    )
    expect(state.duplicates, path).toEqual([])
    expect(state.main, path).toBe(1)
    for (const section of state.sections) {
      expect(section.count, `${path}#${section.id}`).toBe(1)
      expect(section.tag, `${path}#${section.id}`).toBe("SECTION")
    }
    for (const target of state.hashTargets) {
      expect(state.existing, `${path} #${target}`).toContain(target)
    }
  }

  for (const [path, ids] of Object.entries(pageAnchors)) {
    const target = ids[1]
    await page.goto(`${path}#${target}`)
    await expect
      .poll(() => page.evaluate(() => document.querySelector(":target")?.id))
      .toBe(target)
    await expect
      .poll(() =>
        page.evaluate(() => {
          const element = document.querySelector(":target")
          const header = document.querySelector("header")
          if (!element || !header) return false
          const top = element.getBoundingClientRect().top
          return top >= header.getBoundingClientRect().bottom - 1 && top <= 120
        })
      )
      .toBe(true)
  }
})

test("tap targets are at least 24x24 CSS px without scaling icons", async ({
  page,
  isMobile,
}) => {
  const measure = (selector: string) =>
    page.evaluate((scope) => {
      return [...document.querySelectorAll(scope)].flatMap((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          style.opacity === "0" ||
          rect.width === 0 ||
          rect.height === 0
        ) {
          return []
        }
        const name = (
          element.getAttribute("aria-label") ??
          element.textContent ??
          ""
        )
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 40)
        return [{ name, width: rect.width, height: rect.height }]
      })
    }, selector)

  for (const path of [...Object.keys(pageAnchors), "/missing/page/"]) {
    await page.goto(path)
    for (const target of await measure(
      'a[href], button, input, select, textarea, [role="button"], [role="link"]'
    )) {
      expect(target.width, `${path} ${target.name}`).toBeGreaterThanOrEqual(24)
      expect(target.height, `${path} ${target.name}`).toBeGreaterThanOrEqual(24)
    }
    const iconLinks = page.locator('a[aria-label^="Open "]')
    for (let index = 0; index < (await iconLinks.count()); index++) {
      const box = await iconLinks.nth(index).boundingBox()
      expect(box?.width, `${path} icon link ${index}`).toBeGreaterThanOrEqual(
        24
      )
      expect(box?.height, `${path} icon link ${index}`).toBeGreaterThanOrEqual(
        24
      )
      const icon = await iconLinks.nth(index).locator("svg").boundingBox()
      expect(icon?.width, `${path} icon ${index}`).toBeLessThanOrEqual(16)
      expect(icon?.height, `${path} icon ${index}`).toBeLessThanOrEqual(16)
    }
  }

  await page.goto("/")
  const github = page.getByRole("link", { name: "GitHub repository" })
  await expect(github).toBeVisible()
  const githubBox = await github.boundingBox()
  expect(githubBox?.width).toBeGreaterThanOrEqual(24)
  expect(githubBox?.height).toBeGreaterThanOrEqual(24)
  const githubIcon = await github.locator("svg").boundingBox()
  expect(githubIcon?.width).toBe(20)
  expect(githubIcon?.height).toBe(20)

  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation menu" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    for (const target of await measure(
      '[role="dialog"] a[href], [role="dialog"] button'
    )) {
      expect(target.width, `dialog ${target.name}`).toBeGreaterThanOrEqual(24)
      expect(target.height, `dialog ${target.name}`).toBeGreaterThanOrEqual(24)
    }
    await page.getByRole("button", { name: "Close" }).click()
    await expect(page.getByRole("dialog")).toBeHidden()
  }
})

test.describe("analytics consent", () => {
  test("loads only after acceptance, strips query strings and leaves client navigation to enhanced measurement", async ({
    page,
    baseURL,
    isMobile,
  }) => {
    test.skip(!gaId, "Set NEXT_PUBLIC_GA_ID to run analytics tests")
    const origin = new URL(baseURL!).origin
    const external = trackExternal(page, baseURL!)
    await page.goto("/speaking/?q=secret-term#frag", {
      referer: `${origin}/?q=previous-secret#frag`,
    })

    const notice = page.locator("[data-analytics-consent]")
    await expect(notice).toBeVisible()
    await expect(notice).toContainText(
      "This site uses Google Analytics to understand how the site is used."
    )
    await expect(
      notice.getByRole("button", { name: "Allow analytics" })
    ).toBeVisible()
    await expect(
      notice.getByRole("button", { name: "Decline", exact: true })
    ).toBeVisible()
    const settings = page.locator("[data-analytics-settings]")
    await expect(settings).toBeHidden()
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0)
    expect(await dataLayerEntries(page)).toEqual([])
    expect(external).toEqual([])

    await notice.getByRole("button", { name: "Allow analytics" }).click()
    await expect(notice).toBeHidden()
    await expect(settings).toBeVisible()
    await page.waitForFunction(
      () =>
        (window as unknown as { __siteAnalyticsLoaded?: boolean })
          .__siteAnalyticsLoaded === true
    )
    expect(
      await page.evaluate(() => localStorage.getItem("site-analytics-consent"))
    ).toBe("granted")
    expect(external).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${gaId}`,
    ])

    const entries = await dataLayerEntries(page)
    const configs = entries.filter((entry) => entry[0] === "config")
    expect(configs).toEqual([
      [
        "config",
        gaId,
        {
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          cookie_flags: "SameSite=Lax;Secure",
          page_location: `${origin}/speaking/`,
          page_referrer: `${origin}/`,
        },
      ],
    ])
    const pageViews = entries.filter(
      (entry) => entry[0] === "event" && entry[1] === "page_view"
    )
    expect(pageViews).toHaveLength(1)
    expect(pageViews[0]?.[2]).toMatchObject({
      page_location: `${origin}/speaking/`,
      page_referrer: `${origin}/`,
    })
    expect(JSON.stringify(entries)).not.toContain("secret-term")
    expect(JSON.stringify(entries)).not.toContain("previous-secret")
    expect(JSON.stringify(entries)).not.toContain("#frag")

    if (isMobile) {
      await page.getByRole("button", { name: "Open navigation menu" }).click()
      await page
        .getByRole("dialog")
        .getByRole("link", { name: /^Contributions/ })
        .click()
    } else {
      await page.getByRole("link", { name: "Community" }).first().click()
    }
    await expect(page).toHaveURL("/contributions/")
    const afterNavigation = await dataLayerEntries(page)
    expect(afterNavigation).toEqual(entries)
    expect(JSON.stringify(afterNavigation)).not.toContain("page_path")
    expect(
      afterNavigation.filter(
        (entry) => entry[0] === "event" && entry[1] === "page_view"
      )
    ).toHaveLength(1)
  })

  test("never loads after decline and reopens settings to change the decision", async ({
    page,
    baseURL,
  }) => {
    test.skip(!gaId, "Set NEXT_PUBLIC_GA_ID to run analytics tests")
    const external = trackExternal(page, baseURL!)
    await page.goto("/")

    const notice = page.locator("[data-analytics-consent]")
    const settings = page.locator("[data-analytics-settings]")
    await expect(notice).toBeVisible()
    await notice.getByRole("button", { name: "Decline", exact: true }).click()
    await expect(notice).toBeHidden()
    await expect(settings).toBeVisible()
    expect(
      await page.evaluate(() => localStorage.getItem("site-analytics-consent"))
    ).toBe("denied")
    expect(
      await page.evaluate(
        (id) =>
          (window as unknown as Record<string, unknown>)[`ga-disable-${id}`],
        gaId!
      )
    ).toBe(true)
    await page.waitForTimeout(200)
    expect(external).toEqual([])
    expect(await dataLayerEntries(page)).toEqual([])

    await page.reload()
    await expect(notice).toBeHidden()
    await expect(settings).toBeVisible()
    expect(
      await page.evaluate(
        (id) =>
          (window as unknown as Record<string, unknown>)[`ga-disable-${id}`],
        gaId!
      )
    ).toBe(true)
    await page.waitForTimeout(200)
    expect(external).toEqual([])

    await settings.click()
    await expect(notice).toBeVisible()
    await expect(settings).toBeHidden()
    await expect(
      notice.getByRole("button", { name: "Allow analytics" })
    ).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(notice).toBeHidden()
    await expect(settings).toBeVisible()
    await expect(settings).toBeFocused()
    expect(
      await page.evaluate(() => localStorage.getItem("site-analytics-consent"))
    ).toBe("denied")
    await settings.click()
    await expect(notice).toBeVisible()
    await expect(
      notice.getByRole("button", { name: "Allow analytics" })
    ).toBeFocused()
    await notice.getByRole("button", { name: "Allow analytics" }).click()
    await expect(notice).toBeHidden()
    await expect(settings).toBeVisible()
    expect(
      await page.evaluate(() => localStorage.getItem("site-analytics-consent"))
    ).toBe("granted")
    await page.waitForFunction(
      (id) =>
        (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] ===
        false,
      gaId!
    )
    expect(external).toEqual([
      `https://www.googletagmanager.com/gtag/js?id=${gaId}`,
    ])
    expect(
      (await dataLayerEntries(page)).filter(
        (entry) => entry[0] === "event" && entry[1] === "page_view"
      )
    ).toHaveLength(1)

    await settings.click()
    await notice.getByRole("button", { name: "Decline", exact: true }).click()
    await expect(notice).toBeHidden()
    await expect(settings).toBeVisible()
    expect(
      await page.evaluate(() => localStorage.getItem("site-analytics-consent"))
    ).toBe("denied")
    expect(
      await page.evaluate(
        (id) =>
          (window as unknown as Record<string, unknown>)[`ga-disable-${id}`],
        gaId!
      )
    ).toBe(true)
    expect(external).toHaveLength(1)
  })

  test("suppresses the notice and analytics for GPC and DNT", async ({
    browser,
    baseURL,
  }) => {
    test.skip(!gaId, "Set NEXT_PUBLIC_GA_ID to run analytics tests")
    const origin = new URL(baseURL!).origin
    const scripts: (() => void)[] = [
      () => {
        Object.defineProperty(navigator, "globalPrivacyControl", {
          get: () => true,
          configurable: true,
        })
      },
      () => {
        Object.defineProperty(navigator, "doNotTrack", {
          get: () => "1",
          configurable: true,
        })
      },
    ]
    for (const initScript of scripts) {
      const context = await browser.newContext({ baseURL })
      await context.addInitScript(initScript)
      await context.route("**/*", (route) =>
        new URL(route.request().url()).origin === origin
          ? route.continue()
          : route.abort()
      )
      const page = await context.newPage()
      try {
        const external = trackExternal(page, baseURL!)
        await page.goto("/")
        await expect
          .poll(() =>
            page.evaluate(
              (id) =>
                (window as unknown as Record<string, unknown>)[
                  `ga-disable-${id}`
                ],
              gaId!
            )
          )
          .toBe(true)
        await expect(page.locator("[data-analytics-consent]")).toBeHidden()
        await expect(page.locator("[data-analytics-settings]")).toBeHidden()
        await page.waitForTimeout(200)
        expect(external).toEqual([])
        expect(await dataLayerEntries(page)).toEqual([])
        expect(
          await page.evaluate(() =>
            localStorage.getItem("site-analytics-consent")
          )
        ).toBeNull()
      } finally {
        await context.close()
      }
    }
  })
})
