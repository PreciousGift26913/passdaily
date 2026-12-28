import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const BASE = "https://rest.api.bible/v1";
const TTL = 15 * 60 * 1000;
type Edition = { key: string; provider: "apibible"; id: string; title: string; abbreviation: string; attribution?: string; features?: { crossReferences?: boolean; footnotes?: boolean } };
type Book = { id: string; title: string; abbreviation?: string; chapters: number };
type Cached<T> = { until: number; promise: Promise<T> };
let catalogueCache: Cached<Edition[]> | undefined;
const bookCache = new Map<string, Cached<Book[]>>();
const requests = new Map<string, { until: number; count: number }>();
class ProviderError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
function allowedRequest(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const id = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "unknown";
  const now = Date.now();
  for (const [key, value] of requests) if (value.until <= now) requests.delete(key);
  if (requests.size >= 1024 && !requests.has(id)) return false;
  let bucket = requests.get(id);
  if (!bucket) { bucket = { until: now + 60_000, count: 0 }; requests.set(id, bucket); }
  return ++bucket.count <= 30;
}
async function upstream(path: string) {
  const key = process.env.API_BIBLE_KEY;
  if (!key) throw new ProviderError("The API.Bible connection is not configured yet.", 503);
  const response = await fetch(BASE + path, {
    headers: { "api-key": key, Accept: "application/json" },
    cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (response.status === 429) throw new ProviderError("API.Bible's request allowance has been reached. Please choose another translation or try again later.", 429);
  if (response.status === 401 || response.status === 403) throw new ProviderError("This API.Bible edition is temporarily unavailable. Please choose another translation.", 503);
  if (response.status === 404) throw new ProviderError("This passage is not available in the selected edition.", 404);
  if (!response.ok) throw new ProviderError("API.Bible is temporarily unavailable. Please try again later.", 502);
  return response.json();
}
function normalize(value: unknown) { return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
async function getCatalogue(): Promise<Edition[]> {
  if (catalogueCache && catalogueCache.until > Date.now()) return catalogueCache.promise;
  const promise = (async () => {
    const payload = await upstream("/bibles");
    const items = Array.isArray(payload.data) ? payload.data : [];
    const editions: Edition[] = [];
    for (const [abbr, title] of [["NLT", "New Living Translation"], ["MSG", "The Message"], ["GNT", "Good News Translation"], ["NKJV", "New King James Version"]]) {
      const candidates = items.filter((item: any) => typeof item.id === "string" && /^[A-Za-z0-9_-]+$/.test(item.id) &&
        (!item.language?.id || /^(eng|en)$/i.test(item.language.id)));
      const match = (abbr === "NKJV" ? candidates.find((item: any) => (normalize(item.abbreviation) === "nkjv" || normalize(item.name).startsWith("newkingjamesversion")) && item.features?.crossReferences === true) : undefined) || candidates.find((item: any) => normalize(item.abbreviation) === normalize(abbr)) ||
        candidates.find((item: any) => normalize(item.name) === normalize(title)) ||
        (abbr === "GNT" ? candidates.find((item: any) => normalize(item.abbreviation) === "gntd" && normalize(item.name).startsWith("goodnewstranslation")) : undefined) || (abbr === "NKJV" ? candidates.find((item: any) => normalize(item.name).startsWith("newkingjamesversion") || normalize(item.abbreviation).startsWith("nkjv")) : undefined);
      if (match) editions.push({ key: "apibible:" + match.id, provider: "apibible", id: match.id,
        title: match.name || title, abbreviation: match.abbreviation || abbr, attribution: match.copyright || undefined, features: {crossReferences: match.features?.crossReferences, footnotes: match.features?.footnotes} });
    }
    return editions;
  })();
  catalogueCache = { until: Date.now() + TTL, promise };
  try { return await promise; } catch (error) { if (catalogueCache?.promise === promise) catalogueCache = undefined; throw error; }
}
async function getBooks(id: string): Promise<Book[]> {
  const cached = bookCache.get(id);
  if (cached && cached.until > Date.now()) return cached.promise;
  const promise = (async () => {
    const payload = await upstream("/bibles/" + id + "/books?include-chapters=true");
    return (Array.isArray(payload.data) ? payload.data : []).map((book: any) => ({
      id: String(book.id), title: book.name || book.id, abbreviation: book.abbreviation,
      chapters: Array.isArray(book.chapters) ? Math.max(0, ...book.chapters.map((chapter: any) => Number(chapter.number) || 0)) : 0,
    })).filter((book: Book) => /^[A-Z0-9]{3}$/.test(book.id) && book.chapters > 0);
  })();
  bookCache.set(id, { until: Date.now() + TTL, promise });
  try { return await promise; } catch (error) { if (bookCache.get(id)?.promise === promise) bookCache.delete(id); throw error; }
}
const passageParams = "?content-type=text&include-verse-numbers=true&include-titles=true&include-notes=false";
export async function GET(request: NextRequest) {
  if (!allowedRequest(request)) return reply({ error: "Too many Bible requests. Please wait a moment." }, 429);
  const params = request.nextUrl.searchParams;
  const op = params.get("op");
  if (!["catalogue", "books", "passage", "search"].includes(op || "")) return reply({ error: "Invalid Bible request." }, 400);
  try {
    const editions = await getCatalogue();
    if (op === "catalogue") return reply({ translations: editions });
    const id = params.get("id");
    if (!id || !editions.some(edition => edition.id === id)) return reply({ error: "This translation is not available through API.Bible." }, 404);
    const path = "/bibles/" + id;
    if (op === "books") return reply({ books: await getBooks(id) });
    if (op === "passage") {
      const chapter = params.get("chapter") || "";
      const first = params.get("first"), last = params.get("last");
      if (!/^[A-Z0-9]{3}\.[1-9]\d{0,2}$/.test(chapter)) return reply({ error: "Invalid chapter." }, 400);
      let endpoint = "/chapters/" + chapter;
      if (first !== null || last !== null) {
        if (!first || !last || !/^[1-9]\d{0,2}$/.test(first) || !/^[1-9]\d{0,2}$/.test(last) || Number(last) < Number(first) || Number(last) > 200)
          return reply({ error: "Invalid verse range." }, 400);
        endpoint = first === last ? "/verses/" + chapter + "." + first : "/passages/" + chapter + "." + first + "-" + chapter + "." + last;
      }
      const edition = editions.find(item => item.id === id);
      const structuredStudy = params.get("study") === "1";
      const includeNotes=normalize(edition?.abbreviation).startsWith("nkjv") || normalize(edition?.title).startsWith("newkingjamesversion");
      const payload = await upstream(path + endpoint + (structuredStudy ? "?content-type=html&include-verse-numbers=true&include-titles=true&include-notes="+String(includeNotes) : passageParams));
      if (typeof payload.data?.content !== "string" || !payload.data.content.trim()) throw new ProviderError("No Scripture text was returned for this passage.", 502);
      return reply({ content: payload.data.content, copyright: payload.data.copyright, reference: payload.data.reference, fumsToken: payload.meta?.fumsToken, format: structuredStudy ? "html" : "text" });
    }
    const query = (params.get("query") || "").trim();
    const offset = Number(params.get("offset") || 0);
    if (!query || query.length > 100 || !Number.isInteger(offset) || offset < 0 || offset > 90) return reply({ error: "Invalid Scripture search." }, 400);
    const payload = await upstream(path + "/search?" + new URLSearchParams({ query, limit: "15", offset: String(offset) }));
    const data = payload.data || {};
    const refs = (Array.isArray(data.verses) ? data.verses : []).map((verse: any) => verse.id).filter((ref: unknown) => typeof ref === "string" && /^[A-Z0-9]{3}\.\d+\.\d+$/.test(ref));
    const next = offset + 15;
    return reply({ refs, nextOffset: next <= 90 && next < Number(data.total || 0) ? String(next) : "", fumsToken: payload.meta?.fumsToken });
  } catch (error) {
    if (error instanceof ProviderError) return reply({ error: error.message }, error.status);
    return reply({ error: "API.Bible is temporarily unavailable. Please choose another translation or try again later." }, 502);
  }
}
