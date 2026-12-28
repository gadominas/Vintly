# Blueprints

Vintly follows the shared blueprints in https://github.com/gadominas/app-blueprints.
The script's `BLUEPRINTS` block is the source of truth; this table mirrors it and adds deviations.

| Blueprint | Version | Since app version | Deviations |
| --- | --- | --- | --- |
| [stability-patterns](https://github.com/gadominas/app-blueprints/blob/stability-patterns-v1.0.2/blueprints/stability-patterns.md) | 1.0.2 | 1.5.0 | None. Checked with `no-icloud-check.js` (app, widget, installer). Vinted's category cache and the widget snapshot are on the phone (`FileManager.local()`), as caches |
| [in-app-updates](https://github.com/gadominas/app-blueprints/blob/in-app-updates-v1.1.1/blueprints/in-app-updates.md) | 1.1.1 | 1.5.0 | Settings › Updates keeps **Check for updates now** (`checkForUpdate(true)`); in a native shell it is hidden with the switch |
| [settings](https://github.com/gadominas/app-blueprints/blob/settings-v2.0.1/blueprints/settings.md) | 2.0.1 | 1.5.0 | The header has no refresh button: refreshing is a pull-down gesture on the list (and a Refresh button on the On Vinted and Messages tabs), so Settings sits left of **Add photos** instead. App sections: Vinted, Listings (with the AI settings row), Photos, then Privacy. Section cards are built by `cardSections()` after each render (as in Stockit). See the settings map below. Built with (Step 9, 2.0.x, from 1.5.0): the About sheet's element is created on first use with its own click listener, and its page code is ES5 |
| [ai-configuration](https://github.com/gadominas/app-blueprints/blob/ai-configuration-v1.0.2/blueprints/ai-configuration.md) | 1.0.2 | 1.5.0 | `aiCall` takes photos (`images`, base64 JPEGs) as in Stockit and VisionX, and an `opts.search` (max searches) that turns on the provider's web search: Claude's `web_search_20250305` server tool on /v1/messages (paused turns sent back), OpenAI's `web_search` (or `web_search_preview`) on /v1/responses; the cited sources come back in `aiCall.sources`, and `recordUsage` counts `searches` next to the tokens (shown in Token usage). Used by the `specs` feature only. **Photo cleanup** is an OpenAI image edit (`/v1/images/edits`), which `aiCall` can't send: it goes through `aiImageEdit()`, which reads the key the same way, records its tokens with `recordUsage("openai", <image model>, "cleanup", …)` after every request, and always uses OpenAI (Claude has no image output), whichever provider is **In use**. **What AI does** has two switches (Sort new photos into items, Clean photo backgrounds) and the image model menu, filled from the OpenAI key's `gpt-image*` models by `fetchModels` |
| [launch-screen](https://github.com/gadominas/app-blueprints/blob/launch-screen-v1.0.2/blueprints/launch-screen.md) | 1.0.2 | 1.5.0 | None. The name uses the app's `--display` font (`--sp-font`), as in Stockit |
| [widgets](https://github.com/gadominas/app-blueprints/blob/widgets-v1.1.1/blueprints/widgets.md) | 1.1.1 | 1.4.1 | Rows layout (no cells, pins or privacy mode: there are no amounts to hide beyond prices you post publicly). Signed in, the hero is your unread Vinted messages and the rows are who wrote and about which item (never message texts); the model's `at` is the last inbox check, so an old count turns amber. Signed out: items waiting and what you posted lately, with no `at` (that part only changes inside Vintly). The widget never reaches Vinted itself: it can't use the web view's session |
| [portrait-only](https://github.com/gadominas/app-blueprints/blob/portrait-only-v1.0.0/blueprints/portrait-only.md) | 1.0.0 | 1.11.0 | Vinted's own sign-in page opens in a window of its own: a website Vintly doesn't build, so it turns with the phone |
| [ai-invitation](https://github.com/gadominas/app-blueprints/blob/ai-invitation-v1.2.2/blueprints/ai-invitation.md) | 1.2.2 | 1.5.0 | `window.canInvite` holds the card back while photos come in or an item is being prepared or posted |
| [usage-analytics](https://github.com/gadominas/app-blueprints/blob/usage-analytics-v1.1.1/blueprints/usage-analytics.md) | 1.1.1 | 1.5.0 | Event catalog below |

## Recipes

Coding rules every app follows (https://github.com/gadominas/app-blueprints/tree/main/recipes). They describe how the code is written, not a feature, so they aren't listed in the script's `BLUEPRINTS` block or in Built with.

| Recipe | Version | Since app version | Deviations |
| --- | --- | --- | --- |
| [safe-startup](https://github.com/gadominas/app-blueprints/blob/safe-startup-v1.1.0/recipes/safe-startup.md) | 1.1.0 | 1.0.0 | Data files: `items`, `usage`. The big list handed over in pieces is `items` (with thumbnails), 2 at a time. Deferred work at 0.7 s: photos shared to Vintly from the share sheet, then the Vinted sign-in check (every 6 h, or when signed out). Photos live in `Vintly/photos/<item>/`, read on demand with a time limit |
| [portable-bridge](https://github.com/gadominas/app-blueprints/blob/portable-bridge-v1.0.0/recipes/portable-bridge.md) | 1.0.0 | 1.4.1 | none: the page's `flush()` hands bridge URLs to `window.__hostBridge` when it exists |
| [testing](https://github.com/gadominas/app-blueprints/blob/testing-v1.0.0/recipes/testing.md) | 1.0.0 | 1.4.1 | Lint and the conformance packs only: no app scenarios in `tests/cases` yet. Vinted, Claude, OpenAI and PostHog aren't faked (`offline: ['https://']`): they fail like a phone without a connection. The older `tests/e2e.js` (Scriptable emulator) still runs on its own |

## Settings map (settings blueprint, Step 1)

| Value | Now | Control | Section |
| --- | --- | --- | --- |
| Colours, layout, text size, font | `theme`, `density`, `textSize`, `font` | Swatches, segmented controls | Appearance |
| Vinted site (`vinted.lt` …) | `vintedSite` | Menu | Vinted |
| Your Vinted account | the web view's session (cookies), never stored by Vintly | Sign in / Switch / Check | Vinted |
| Remove photos after posting | `removePhotosAfter` | Switch | Vinted |
| Listing language, second language | `lang`, `lang2` | Menus | Listings |
| Both languages in the title, a little humour | `bothTitles`, `humour` | Switches | Listings |
| Cleaning style (item's own pixels, AI studio photo, off) | `cleanStyle` | Segmented control | Photos |
| Stickers for kids (all items, kids' items, off) | `stickers` | Segmented control | Photos |
| Vintly QR code on the main photo | `qrBadge` | Switch | Photos |
| Sort new photos into items, look up technical details, clean photo backgrounds | `ai`, `aiSpecs`, `aiClean` | Switches | AI settings › What AI does |
| Image model | `imageModel` | Menu | AI settings › What AI does |
| Price below the usual, rounding, lowest price | `priceBelowPct`, `priceRound`, `priceMin` | Tunables | Pricing |
| Photo size, soft edge, room around the item, photos per item | `photoMax`, `maskGrow`, `itemMargin`, `maxPhotos` | Tunables | Photos |
| Photos AI looks at, their size | `aiPhotos`, `aiPhotoPx` | Tunables | AI |
| Time limit for Vinted, category refresh, check messages every | `vintedTimeout`, `catalogDays`, `inboxEveryMin` | Tunables | Vinted |
| Keep posted items for | `keepPostedDays` | Tunable | Keeping items |
| Widget refresh, out of date after | `widgetRefreshMin`, `widgetStaleMin` (1440: used about once a day) | Tunables | Widget |
| To post / Posted tab | `tab` | Tabs | Remembered pick |
| Vinted signed in, last check, your Vinted id and login | `vintedOk`, `vintedAt`, `vintedUser` | none | Internal state |
| Your listings, conversations, unread count | the local Vinted cache (`vintly-vinted-cache.json`, on this iPhone) | none | Cache |
| Vinted's endpoints, colours cache, CSRF lookup, condition ids | code constants | none | Code |

## Usage events (usage-analytics, Step 4)

| Event | Properties |
| --- | --- |
| `app_open` | `layout`, `theme`, `ai_key`, `cleaning` (keep, studio, off), `signed_in` |
| `photos_added` | `photos`, `source` (camera, library, share) |
| `items_sorted` | `photos`, `items`, `provider` |
| `photos_cleaned` | `photos`, `ok`, `style` |
| `item_prepared` | `provider`, `photos`, `vinted` (fields filled), `seconds` |
| `item_posted` | `photos`, `mode` (post, draft), `cleaned`, `decor` (both, stickers, qr, none) |
| `specs_found` | `specs` (count), `via` (web, record, printed), `match` (exact, similar, none) |
| `listing_deleted` | none |
| `pulled_to_refresh` | `tab` (todo, posted, msgs) |
| `conversation_opened` | none |
| `reply_sent` | none |
| `vinted_signed_in` | `site` (lt, pl, de …) |
| `app_updated` | `from`, `to` |
| `usage_opt_in`, `usage_test` | none |

Never sent: photos, titles, descriptions, prices, brands, categories, messages, buyers' names, the Vinted account or anything read from Vinted.
