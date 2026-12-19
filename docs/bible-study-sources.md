# Bible translations and word study

PASS Daily defaults to KJV. Existing YouVersion and AO Lab licences still determine available editions.

## Additional copyrighted translations

API.Bible's Starter plan currently advertises up to three licensed Bible editions and 5,000 calls/month at no charge for non-commercial projects. NLT and MSG are advertised in its catalogue; NKJV has a non-commercial monthly end-user restriction. The PASS Daily account selected NLT, MSG and GNT. The integration discovers these three editions from the account's authorized API catalogue, without hard-coded translation IDs. NKJV is not included.

Set API_BIBLE_KEY as a Vercel Secret for the relevant environments and redeploy. Never expose it through NEXT_PUBLIC variables or client-side code. The same-origin /api/bible route validates edition and passage parameters; it caches catalogue and book metadata for 15 minutes per instance, never persists copyrighted Scripture text, and applies a basic per-instance request limiter (not a distributed quota). API.Bible's plan allowance remains the authoritative monthly limit. The reader requests text on demand, shows provider copyright and attribution, and submits FUMS tokens with the official browser tracker. No PASS Daily account ID, name or email is passed to the tracker. Other providers remain independent.

Preview test: find NLT, MSG and GNT in the Bible version selector, open John 3 and John 3:16, search a phrase, try Load More Results, change back to KJV, reload to verify the saved preference, and verify copyright and source appear. Watch API.Bible usage in the dashboard. Actual availability depends on the active secret and licences. Do not scrape or redistribute copyrighted texts.

- https://docs.api.bible/quick-start/licensing-and-access/
- https://docs.api.bible/resources/fair-use/
- https://docs.api.bible/quick-start/rate-limiting/

- https://api.bible/bibles
- https://care.api.bible/article/378-comparing-api-bible-plans
- https://www.api.bible/terms-and-conditions
- https://api.nlt.to/ (standalone API shuts down January 1, 2027; use API.Bible)
- https://platform.youversion.com/platform/licenses

## Word Study
The on-demand Word Study panel uses AO Lab's documented public HTTPS endpoints, with no authentication or Firebase writes. It uses Berean's interlinear public-domain tables for contextual word glosses and STEP Bible's brief Hebrew/Aramaic/Greek lexicons (TBESH/TBESG), CC BY 4.0. Attribution and licence links appear within the panel. Original definitions are rendered as plain text, not HTML. English glosses are explicitly BSB-source interlinear glosses, not necessarily KJV wording.

Sources:
- https://bible.helloao.org/docs/reference/datasets/
- https://github.com/STEPBible/STEPBible-Data
- https://www.stepbible.org/
- https://creativecommons.org/licenses/by/4.0/
- https://berean.bible/

Test: open Bible reader, navigate to Genesis 1 and John 1, open Word Study, pick a verse, filter words by English gloss, click a Strong's number, look up H430 or G3056 directly. Test invalid ID, unavailable chapter, network errors and narrow mobile screens. No whole-lexicon download or global English definition search is implemented; lookup by Strong's number and filter within a verse are supported. Word study data is fetched on demand and is subject to provider availability; the openly licensed upstream data makes a self-hosted fallback possible later.
