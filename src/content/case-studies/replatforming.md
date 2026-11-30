## The situation

Across eight years (2017–2025), I led product through thirteen live replatforms across four publishing brands: **metro.us**, **Newsweek**, **GQ's ten markets**, and **Condé Nast Traveller**.

Every one of them dipped after cutover. Every one of them came back.

## What actually breaks during a cutover

Most replatform plans focus on the CMS and the front-end templates. The things that quietly cost traffic and revenue live in the seams around them:

- **URL structure and redirect maps** — legacy article URLs, pagination, tag archives, and AMP or feed endpoints that silently 404.
- **Taxonomy and internal linking** — category hierarchies that change between platforms and flatten years of crawl equity.
- **Ad tech, consent, and analytics** — tag firing order, header bidding wrappers, CMP signals, and GA4/Search Console continuity that look fine in staging and drop yield in production.
- **Editorial workflow on the far side** — newsrooms hitting publishing friction on day one while the team is still triaging cutover bugs.

## Four things that decide whether traffic holds

**1. Freeze the redirect and URL contract before templates are built.** Treat every live URL pattern as an API contract with automated pre-cutover verification.

**2. Audit the full integration surface.** Ad stack, consent management, analytics, affiliate commerce, newsletters, and syndication feeds need explicit sign-off owners — not assumptions.

**3. Phase the cutover.** Run parallel validation, monitor Search Console and Core Web Vitals daily from hour one, and keep rollback or hotfix paths clear during hypercare.

**4. Train the newsroom before launch day.** A platform migration isn't finished when DNS flips; it's finished when editorial publishes at normal speed without workarounds.
