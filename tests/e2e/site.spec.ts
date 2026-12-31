import { readFile, readdir } from "node:fs/promises"
import { expect, test } from "@playwright/test"
import { siteConfig } from "../../resume.config"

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

    const id = process.env.NEXT_PUBLIC_GA_ID
    if (id) {
      await expect(page.locator("#_next-ga")).toHaveAttribute(
        "src",
        "https://www.googletagmanager.com/gtag/js?id=" + id
      )
      expect(await page.locator("#_next-ga-init").textContent()).toContain(id)
    } else {
      await expect(page.locator("#_next-ga, #_next-ga-init")).toHaveCount(0)
    }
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

  const id = process.env.NEXT_PUBLIC_GA_ID
  if (id) {
    // The Google script is blocked. Next still queues route changes locally.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const dataLayer = window.dataLayer ?? []
          return dataLayer.map((entry) =>
            Array.from(entry as ArrayLike<unknown>)
          )
        })
      )
      .toContainEqual(["config", id, { page_path: "/speaking/" }])
  }
})
