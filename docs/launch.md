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

## The legal pages promise response times and a second reviewer

Both pages now make commitments that only hold if someone is on the other end of
`hello.orpita@gmail.com`. Nothing in the repo or in the work so far establishes that the address is
monitored, who covers it, or that a second organiser exists to hear an appeal.

| promise | page | what it needs before release |
| --- | --- | --- |
| a removal request is answered within 7 days | Terms, "Your comments stay yours" | a named owner, a rota that covers holidays, and a way to measure it |
| a report is acknowledged within 7 days | Conduct, "What happens after a report" | the same owner and rota, and a record of acknowledgement dates |
| only the organisers read reports | Conduct, "Reporting a problem" | a named list of who that is, and inbox access limited to them |
| a decision can be appealed within 14 days, reviewed by a second organiser | Conduct, "What happens after a report" | at least two organisers, one of whom did not make the first decision |

At launch, fill in the owner, the staffing and the measurement for each row. Where a promise cannot be
staffed, soften the wording before release rather than shipping a deadline nobody is watching. The page
copy is not changed until that decision is made.

## 13 is the site's floor, not Discord's minimum

The pages say 13 or older to comment or to join the Discord server. That is this site's own floor.
Discord sets its own minimum, which varies by country and is higher than 13 in some of them, so 13 does
not establish that a visitor may join Discord from where they are. The link for readers is
<https://support.discord.com/hc/en-us/articles/360040724612-Why-is-Discord-asking-for-my-birthday>.

At launch, check the age wording reads as a floor rather than an eligibility test, and decide whether
the Discord link belongs on the page next to the age line.
