# Working with the UK and Europe: rules to follow

Checked 5 December 2026. A working checklist, not legal advice and not a complete list. Have someone qualified review it before she takes on EU or UK clients or releases the app there.

## The website
| Rule | State |
|---|---|
| Analytics only after consent, "Decline" as easy as "Allow", choice can be changed (GDPR, ePrivacy, UK PECR) | Built |
| No fonts or other files from third parties before consent | Fonts served from the site. A Turnstile spam check, if switched on, loads from Cloudflare: say so on the privacy page first |
| Privacy notice: who, why, legal basis, who processes, transfers, retention, rights, complaints (GDPR Art. 13) | Draft on the privacy page. Needs a privacy email (`privacyEmail` in `content/site.json`) |
| Processor terms with Cloudflare and Google | Accept or check their data processing terms in each account |
| EU representative for a business outside the EU (GDPR Art. 27) | Open. A rarely used contact form may be exempt; regular tracking or an app with users probably is not. Ask |
| UK representative (UK GDPR Art. 27) | Open, same question |
| Legal notice (Impressum) for Germany | Open. Ask before publishing any postal address |
| Accessibility (European Accessibility Act, WCAG) | Basics built; no formal audit. Ask whether the small-business exemption applies |

## The iPhone app, before release in the EU or UK
- Apple asks every developer to declare EU Digital Services Act trader status. A trader's address, phone and email are shown on the EU App Store page: decide which business details to use. [Apple's help](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-compliance-information)
- Privacy policy URL, App Privacy answers that match what the app really collects, account deletion inside the app if it has accounts.
- If it uses AI: EU AI Act Article 50 transparency duties have applied since 2 August 2026 (tell people they are dealing with AI, label generated content). Check the current legal text.
- Children: if under-18s can use it, this needs separate review.

## Outreach
- No unsolicited marketing email to people in Germany or the rest of the EU without consent. Write only where invited or where a call is open.
- Follow, comment and post by hand, within each platform's rules (see `APPROVALS.md`).
