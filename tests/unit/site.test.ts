import { expect, test } from "vitest"
import { siteConfig } from "../../resume.config"
import robots from "../../src/app/robots"
import sitemap from "../../src/app/sitemap"
import { buildBaseGraph, buildProfilePage } from "../../src/lib/structured-data"
import worker from "../../wrangler.json"

test("the Worker serves just the export with no public bindings", () => {
  expect(worker).toMatchObject({
    name: "schwannden-resume",
    compatibility_date: "2026-12-01",
    workers_dev: false,
    preview_urls: false,
    assets: {
      directory: "./out",
      html_handling: "auto-trailing-slash",
      not_found_handling: "404-page",
    },
  })
  for (const key of ["main", "routes", "route"]) {
    expect(worker).not.toHaveProperty(key)
  }
})

test("crawler URLs retain their original spelling and priorities", () => {
  const origin = "https://resume.schwannden.com"
  expect(siteConfig.url).toBe(origin)
  expect(robots()).toEqual({
    rules: { userAgent: "*", allow: "/" },
    sitemap: origin + "/sitemap.xml",
  })
  expect(sitemap().map(({ url, priority }) => [url, priority])).toEqual([
    [origin, 1],
    [origin + "/speaking", 0.8],
    [origin + "/contributions", 0.8],
  ])
})

test("the profile references the site's shared Person and WebSite", () => {
  const profile = buildProfilePage()
  const graph = buildBaseGraph()["@graph"]
  expect(graph).toContainEqual(
    expect.objectContaining({ "@type": "Person", ...profile.mainEntity })
  )
  expect(graph).toContainEqual(
    expect.objectContaining({ "@type": "WebSite", ...profile.isPartOf })
  )
})
