# Launch checks

Things that are correct now only because the site is not published yet, or that only make sense at the
moment it is. Each entry is a check to run at launch, not a defect to fix early. If one of them looks
wrong while the site still lives on the preview site, that is expected.

## Canonical and og:url point at orpita-community.web.app

`lib/site.ts` builds every canonical link, the `og:url`, and the JSON-LD `@id` values from `SITE.origin`,
which is `https://orpita-community.web.app`. That is the intended public origin, so the markup is right
once the site is published there. It is harmless today because the preview site sends
`X-Robots-Tag: noindex, nofollow`, so nothing indexes the preview host.

It becomes wrong in exactly one case: a custom domain replacing `orpita-community.web.app`. At launch,
check that `SITE.origin` matches the domain the site is actually served from.

Until then, do not "fix" it to the preview host. Pointing the canonical at a preview URL is the failure
this note exists to prevent, and it would ship to the public site the moment the two swap places.

## The public site is not published yet

`orpita-community.web.app` returns 404 at `/` and `/en/` (checked 2026-12-06). The default site is
disabled at Amr's request. The preview site is what serves the build.

The one key that keeps a push to `main` from publishing to the public origin is `hosting.site` in
`firebase.json`. The deploy job in `.github/workflows/ci.yml` names `channelId: live` and no site, so
without that key the same job publishes to the real site. The check is written out in
`restructure/README.md`, under "The site key is the only thing keeping a push to main off the public
origin".

## Turning the public site on is a decision, not a step in a merge

Nothing in CI should publish `orpita-community.web.app` until Amr says so. When he does, the order that
avoids a wrong-origin window is: confirm `SITE.origin`, then change `hosting.site`, then deploy. Changing
the site key first publishes pages whose canonical tags still name the preview or the wrong domain.
