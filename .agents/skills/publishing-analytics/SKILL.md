---
name: publishing-analytics
description: Verify, change or extend Google Analytics 4 and Search Console setup for a published site, including consent gates, URL sanitization and Google tag configuration.
---

# Manage site analytics and Search Console

Read the repository instructions, its publishing guide and its analytics tests before changing measurement. Use this skill for verification, new sites and configuration changes. Keep site code in its owning repository. Keep property inventory and provider evidence in the private workspace records.

## Property layout

- Use one GA4 property per public site. Keep one account for the personal and Fruitful Tools sites and a separate account for the church service. Name the property and web stream after the primary hostname. Set the stream default URI to the live HTTPS URL. Use TWD and Asia/Taipei. Do not create properties for root 404 handlers, the login service or retired hosts.
- In Search Console, keep one domain property per owned domain and one URL-prefix child property for each public hostname. Keep the existing church domain property. Add a child property only after its parent domain property is verified.
- Link each GA4 web stream to the Search Console property for its exact hostname. Use the URL-prefix child when it exists. Use the church domain property for the church host. Leave the parent domain properties unlinked in GA4.
- Preserve DNS verification tokens that also support Google Workspace or other services. Never commit a raw token. Remove a token or a standalone site domain property only after its replacement verifies and no other service uses the token. Do not add a verification meta tag when the parent domain property already verifies the host.

## Shared GA4 baseline

- Keep 14-month event retention and 14-month user retention with reset on new activity. Keep Google Signals off.
- Enable scrolls, outbound clicks, page changes, file downloads and video engagement in enhanced measurement. Disable site search and form interactions.
- Keep the auto-created `purchase` key event. Delete unused key events. Add key events, custom dimensions, calculated metrics or BigQuery export only after a separate measurement decision.
- Enable URL query redaction for `q`, `s`, `search`, `query`, `keyword`, `email`, `token`, `invite`, `invitation`, `code` and `key`. Keep UTM parameters. Keep email redaction on.
- Turn off Google products and services, modeling contributions and business insights, technical support and recommendations on both accounts. Turn technical support on only while working with Google support.
- Add an internal traffic rule named `Owner public IP` with `traffic_type` set to `internal`. Never write the raw IP in a tracked file, commit message or log.
- Create `Internal Traffic` and `Developer traffic` data filters with operation `Exclude` and state `Testing`. After GA4 processes events, confirm that the `Test data filter name` dimension marks matching events for both filters. Switch a filter to `Active` only after that check and after the owner approves the change. Activation is irreversible for collected data.

## Consent and site code

- Keep the consent gate opt-in. Do not load gtag or any analytics script before explicit acceptance. Make no analytics network request before acceptance.
- Respect Global Privacy Control and Do Not Track. When either signal is present, hide the notice, do not load analytics and ignore a stored grant.
- Store the choice in `localStorage` under `site-analytics-consent`. Show a non-blocking notice in the site language. Give every self-hosted gate a persistent control in the site language that reopens the notice and changes the choice. Do not link to a privacy policy page until one exists.
- Sanitize `page_location` and `page_referrer` to origin and pathname. Remove query strings and fragments before sending. Omit a value when it cannot be parsed.
- Set `send_page_view: false`, `allow_google_signals: false`, `allow_ad_personalization_signals: false` and `cookie_flags: 'SameSite=Lax;Secure'` in the gtag configuration.
- Send one `page_view` per navigation. For interactive navigation rely on enhanced measurement page changes. Do not add a second route tracker.
- Keep consent code in each site repository. Do not add a shared consent package.
- Keep analytics off in test and preview builds. Builds without a valid measurement ID must contain no consent markup and no analytics loader. Enable a production measurement ID only after production consent and URL behavior is verified.
- Leave `blog.schwannden.com` under Substack's consent behavior. Do not send prayer or poem bodies, search terms, annotations, form input, invitation tokens or personal reading details. Review URLs, referrers, page titles and query parameters for disclosure.

## Google tag containers

- Use one Google tag container per property and stream. Add the `Owner public IP` internal traffic rule to the stream Google tag settings and publish a container version.
- For automatic events such as scrolls, use Data Layer variables `Site Page Location` and `Site Page Referrer`. Map them to `page_location` and `page_referrer` in the tag configuration. Set `send_page_view` to false and keep the privacy flags in the tag configuration. Custom JavaScript variables do not resolve in Google tag mode.
- Have the site loader pass sanitized `page_location` and `page_referrer` in the gtag configuration. For catalog loaders that auto-send events, push sanitized `site_page_location` and `site_page_referrer` values to the data layer before gtag loads. Publish the container and inspect the live request or compiled configuration.

## Verification

- Verify GA4 admin settings by read-back through the Admin API or the admin interface. Check every property, stream, retention, Signals, enhanced measurement, key event, redaction, account data-sharing, data filter, Search Console link and internal traffic rule. Check unchanged baseline fields in the same read-back.
- Verify Search Console on the property selector and Sitemaps page. Confirm that every expected domain and child property is present and verified, no property remains unverified and each site sitemap submitted successfully on its parent and child. Confirm that the GA4 Search Console links show a matching row for every web stream. The church host has no sitemap.
- Verify production in a fresh browser profile or context. Before consent, confirm no gtag script and no analytics request. After consent, confirm `page_view` and `scroll` collect requests carry sanitized `dl` and `dr`, plus `npa=1`, `ngs=1` and `tt=internal`. Confirm the data layer carries the privacy configuration. Check GA4 Realtime and DebugView, and record what you observed. DebugView can omit a debug device even when Realtime receives the event. Report the gap instead of inferring success.
- Keep unit and browser tests for acceptance, refusal, GPC and DNT, reopening, URL sanitization, one page view per navigation and the build without a measurement ID. Run the repository validation command.
- Record provider changes in the private workspace audit record where one exists. Include the resource, actor, UTC time, change, verification, recovery and public evidence URL. Regenerate and validate the audit report. Do not put verification tokens, raw IPs, account identifiers or local paths in tracked files or logs.

## Adding or changing a site

1. Capture the current Search Console properties, GA4 property and stream IDs, consent state and verification records.
2. Verify the domain property first. Add and verify the URL-prefix child when the parent does not already prove ownership.
3. Create or update the GA4 property in the matching account. Apply the shared GA4 baseline and link the Search Console property.
4. Create or update the Google tag container, internal traffic rule and automatic event URL configuration.
5. Implement the consent gate in the site repository and keep collection off in tests and previews.
6. Merge and release the site change. Verify consent, requests and GA4 reports on the production host. Enable the production measurement ID only after that check.
7. Update the workspace analytics guide, property records and audit ledger after observing the result.
