"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { initAnalyticsConsent } from "@/lib/analytics-client"

export function AnalyticsConsent({ gaId }: { gaId: string }) {
  React.useEffect(() => {
    initAnalyticsConsent()
  }, [])

  return (
    <>
      <aside
        data-analytics-consent
        data-ga-id={gaId}
        role="region"
        aria-label="Analytics consent"
        hidden
        className="fixed inset-x-4 bottom-4 z-[110] mx-auto max-w-xl rounded-xl border border-border bg-background p-4 text-sm text-foreground shadow-lg sm:flex sm:items-center sm:gap-4"
      >
        <p className="flex-1">
          This site uses Google Analytics to understand how the site is used.
          Search terms and page content are never sent.
        </p>
        <span className="mt-3 flex shrink-0 flex-wrap gap-2 sm:mt-0">
          <Button type="button" size="sm" data-analytics-accept>
            Allow analytics
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-analytics-decline
          >
            Decline
          </Button>
        </span>
      </aside>
      <Button
        type="button"
        size="sm"
        variant="outline"
        data-analytics-settings
        hidden
        className="fixed bottom-4 right-4 z-[110] rounded-full shadow-md"
      >
        Analytics settings
      </Button>
    </>
  )
}
