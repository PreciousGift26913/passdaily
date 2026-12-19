# Bible translations and word study

PASS Daily defaults to KJV. Existing YouVersion and AO Lab licences still determine available editions.

## Additional copyrighted translations

API.Bible's Starter plan currently advertises up to three licensed Bible editions and 5,000 calls/month at no charge for non-commercial projects. NLT and MSG are advertised in its catalogue; NKJV has a non-commercial monthly end-user restriction. The exact access and approved licences must be checked in the account before integrating. Do not scrape or redistribute copyrighted texts. Never expose an API.Bible secret key in NEXT_PUBLIC variables or client-side code. When approved, integrate via a rate-limited server route and comply with publisher restrictions, attribution, caching and FUMS requirements.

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
