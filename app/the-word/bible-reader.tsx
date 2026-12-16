"use client";

import { useEffect, useMemo, useState } from "react";

type Provider = "youversion" | "ao";
type Translation = {
  key: string;
  provider: Provider;
  id: string | number;
  title: string;
  abbreviation: string;
  attribution?: string;
  licenseUrl?: string;
};
type Book = { id: string; title: string; chapters: number };
type AoContentItem = {
  type: string;
  number?: number;
  content?: Array<string | { text?: string; poem?: number; wordsOfJesus?: boolean } | { heading?: string } | { lineBreak?: boolean } | { noteId?: number }>;
};

const YV_API = "https://api.youversion.com/v1";
const AO_API = "https://bible.helloao.org/api";

export default function PassDailyBibleReader() {
  const appKey = process.env.NEXT_PUBLIC_YVP_APP_KEY;
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [selectedKey, setSelectedKey] = useState(appKey ? "youversion:3034" : "ao:BSB");
  const [books, setBooks] = useState<Book[]>([]);
  const [bookId, setBookId] = useState("JHN");
  const [chapterNumber, setChapterNumber] = useState(3);
  const [chapterData, setChapterData] = useState<any>(null);
  const [yvPassage, setYvPassage] = useState<{ content: string; reference?: string } | null>(null);
  const [loadingVersions, setLoadingVersions] = useState(true);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [error, setError] = useState("");

  const selectedTranslation = useMemo(
    () => translations.find((item) => item.key === selectedKey),
    [translations, selectedKey],
  );

  useEffect(() => {
    let active = true;
    async function loadTranslations() {
      setLoadingVersions(true);
      const results: Translation[] = [];

      const aoRequest = fetch(`${AO_API}/available_translations.json`)
        .then((response) => {
          if (!response.ok) throw new Error("Could not load the open Bible catalogue.");
          return response.json();
        })
        .then((payload) => {
          const openEnglish = (payload.translations || []).filter((item: any) => {
            const isEnglish =
              item.language === "eng" ||
              item.languageEnglishName === "English" ||
              item.languageName === "English";
            // AO Lab's current catalogue exposes these licence flags at the
            // translation level. Keep nested-license support for older entries.
            const license = item.license || item;
            const isPublicDomain =
              license.publicDomain === true || item.publicDomain === true;
            const permitsReuse =
              (license.commercialUse === "allowed" || item.commercialUse === "allowed") &&
              (license.derivatives === "allowed" || item.derivatives === "allowed");
            return isEnglish && (isPublicDomain || permitsReuse) && item.numberOfBooks > 0;
          });
          openEnglish.forEach((item: any) => results.push({
            key: `ao:${item.id}`,
            provider: "ao",
            id: item.id,
            title: item.englishName || item.name || item.id,
            abbreviation: item.shortName || item.abbreviation || item.id,
            attribution: item.licenseNotice || item.licenseNotes || undefined,
            licenseUrl: item.licenseUrl || item.website || undefined,
          }));
        });

      const yvRequest = appKey
        ? (async () => {
            let pageToken = "";
            do {
              const params = new URLSearchParams();
              params.set("language_ranges[]", "en");
              params.set("page_size", "99");
              if (pageToken) params.set("page_token", pageToken);
              const response = await fetch(`${YV_API}/bibles?${params.toString()}`, {
                headers: { "X-YVP-App-Key": appKey },
              });
              if (!response.ok) throw new Error("YouVersion editions could not be loaded.");
              const payload = await response.json();
              (payload.data || []).forEach((item: any) => results.push({
                key: `youversion:${item.id}`,
                provider: "youversion",
                id: item.id,
                title: item.title || item.localized_title || item.abbreviation,
                abbreviation: item.abbreviation || item.localized_abbreviation || String(item.id),
                attribution: item.copyright || item.promotional_content || undefined,
              }));
              pageToken = payload.next_page_token || "";
            } while (pageToken);
          })()
        : Promise.resolve();

      await Promise.allSettled([aoRequest, yvRequest]);
      if (!active) return;

      const unique = Array.from(new Map(results.map((item) => [item.key, item])).values())
        .sort((a, b) => a.title.localeCompare(b.title));
      setTranslations(unique);
      const preferred = unique.find((item) => item.key === selectedKey)
        || unique.find((item) => item.key === "youversion:3034")
        || unique.find((item) => item.key === "ao:eng_kjv")
        || unique.find((item) => item.key === "ao:BSB")
        || unique[0];
      if (preferred) setSelectedKey(preferred.key);
      if (unique.length === 0) setError("Bible editions are temporarily unavailable. Please try again shortly.");
      setLoadingVersions(false);
    }
    loadTranslations();
    return () => { active = false; };
    // Load the catalogue once for this app key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appKey]);

  useEffect(() => {
    if (!selectedTranslation) return;
    let active = true;
    setLoadingBooks(true);
    setError("");
    setChapterData(null);
    setYvPassage(null);

    const translation = selectedTranslation;
    async function loadBooks() {
      try {
        let nextBooks: Book[] = [];
        if (translation.provider === "youversion") {
          if (!appKey) throw new Error("The YouVersion connection is not configured.");
          const response = await fetch(`${YV_API}/bibles/${translation.id}/index`, {
            headers: { "X-YVP-App-Key": appKey },
          });
          if (!response.ok) throw new Error("Books for this YouVersion edition could not be loaded.");
          const payload = await response.json();
          nextBooks = (payload.books || []).map((item: any) => ({
            id: item.id,
            title: item.title || item.full_title || item.id,
            chapters: (item.chapters || []).length,
          }));
        } else {
          const response = await fetch(`${AO_API}/${translation.id}/books.json`);
          if (!response.ok) throw new Error("Books for this open edition could not be loaded.");
          const payload = await response.json();
          nextBooks = (payload.books || []).map((item: any) => ({
            id: item.id,
            title: item.commonName || item.name || item.id,
            chapters: item.numberOfChapters || 1,
          }));
        }
        if (!active) return;
        setBooks(nextBooks);
        const preferredBook = nextBooks.find((item) => item.id === "JHN") || nextBooks[0];
        if (preferredBook) {
          setBookId(preferredBook.id);
          setChapterNumber(preferredBook.id === "JHN" && preferredBook.chapters >= 3 ? 3 : 1);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load Bible books.");
      } finally {
        if (active) setLoadingBooks(false);
      }
    }
    loadBooks();
    return () => { active = false; };
  }, [selectedTranslation, appKey]);

  const selectedBook = books.find((item) => item.id === bookId);

  useEffect(() => {
    if (!selectedTranslation || !selectedBook) return;
    let active = true;
    setLoadingChapter(true);
    setError("");
    setChapterData(null);
    setYvPassage(null);

    const translation = selectedTranslation;
    async function loadChapter() {
      try {
        if (translation.provider === "youversion") {
          if (!appKey) throw new Error("The YouVersion connection is not configured.");
          const passageId = `${bookId}.${chapterNumber}`;
          const response = await fetch(
            `${YV_API}/bibles/${translation.id}/passages/${encodeURIComponent(passageId)}?format=html&include_headings=true&include_notes=true`,
            { headers: { "X-YVP-App-Key": appKey } },
          );
          if (!response.ok) throw new Error("This passage could not be loaded from YouVersion. The edition may not be licensed for this app.");
          const payload = await response.json();
          if (active) setYvPassage(payload);
        } else {
          const response = await fetch(`${AO_API}/${translation.id}/${bookId}/${chapterNumber}.json`);
          if (!response.ok) throw new Error("This chapter could not be loaded from the open Bible source.");
          const payload = await response.json();
          if (active) setChapterData(payload);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load this chapter.");
      } finally {
        if (active) setLoadingChapter(false);
      }
    }
    loadChapter();
    return () => { active = false; };
  }, [selectedTranslation, selectedBook, bookId, chapterNumber, appKey]);

  useEffect(() => {
    if (!appKey || typeof document === "undefined") return;
    const styles = [
      "https://cdn.youversion.com/platform/1/bible.css",
      `https://api.youversion.com/v1/fonts/1/stylesheet?app_key=${encodeURIComponent(appKey)}`,
    ];
    const added = styles.map((href) => {
      const existing = document.querySelector(`link[href="${href}"]`);
      if (existing) return null;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
      return link;
    });
    return () => added.forEach((link) => link?.remove());
  }, [appKey]);

  function renderAoVerseContent(content: AoContentItem["content"]) {
    return (content || []).map((part, index) => {
      if (typeof part === "string") return <span key={index}>{part}</span>;
      if ("text" in part && part.text) return <span key={index} className={part.poem ? "pass-verse-poetry" : ""}>{part.text}</span>;
      if ("lineBreak" in part && part.lineBreak) return <br key={index} />;
      if ("heading" in part && part.heading) return <strong key={index}>{part.heading}</strong>;
      return null;
    });
  }

  function changeChapter(next: number) {
    if (!selectedBook || next < 1 || next > selectedBook.chapters) return;
    setChapterNumber(next);
  }

  return (
    <div className="pass-unified-reader">
      <div className="pass-reader-return"><a href="/the-word/old-testament-journey#daily-reading">← Back to my Old Testament reading plan</a><span>Your selected week and day are saved on this device.</span></div>
      <div className="pass-reader-toolbar">
        <label>
          <span>Bible translation</span>
          <select value={selectedKey} onChange={(event) => setSelectedKey(event.target.value)} disabled={loadingVersions}>
            {translations.map((item) => (
              <option key={item.key} value={item.key}>{item.abbreviation} — {item.title}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Book</span>
          <select value={bookId} onChange={(event) => { setBookId(event.target.value); setChapterNumber(1); }} disabled={loadingBooks || books.length === 0}>
            {books.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <label className="pass-chapter-select">
          <span>Chapter</span>
          <select value={chapterNumber} onChange={(event) => setChapterNumber(Number(event.target.value))} disabled={!selectedBook}>
            {Array.from({ length: selectedBook?.chapters || 1 }, (_, index) => index + 1).map((number) => (
              <option key={number} value={number}>{number}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="pass-reader-reading-area">
        <div className="pass-reader-navigation">
          <button type="button" onClick={() => changeChapter(chapterNumber - 1)} disabled={!selectedBook || chapterNumber <= 1}>← Previous</button>
          <div>
            <p className="eyebrow">READ THE WORD</p>
            <h3>{selectedBook?.title || "Preparing your Bible"} {selectedBook ? chapterNumber : ""}</h3>
          </div>
          <button type="button" onClick={() => changeChapter(chapterNumber + 1)} disabled={!selectedBook || chapterNumber >= selectedBook.chapters}>Next →</button>
        </div>

        {(loadingVersions || loadingBooks || loadingChapter) && (
          <div className="pass-reader-message" role="status">Preparing your reading…</div>
        )}
        {error && <div className="pass-reader-error" role="alert">{error}</div>}

        {!loadingChapter && yvPassage?.content && selectedTranslation?.provider === "youversion" && (
          <div className="pass-yv-content" data-yv-sdk="" data-slot="yv-bible-renderer" dangerouslySetInnerHTML={{ __html: yvPassage.content }} />
        )}

        {!loadingChapter && chapterData?.chapter?.content && selectedTranslation?.provider === "ao" && (
          <div className="pass-ao-content">
            {(chapterData.chapter.content as AoContentItem[]).map((item, index) => {
              if (item.type === "heading") return <h4 className="pass-ao-heading" key={index}>{(item.content || []).join(" ")}</h4>;
              if (item.type === "line_break") return <div className="pass-ao-paragraph-break" key={index} />;
              if (item.type === "verse") return (
                <p className="pass-ao-verse" key={index}>
                  <sup>{item.number}</sup>
                  <span>{renderAoVerseContent(item.content)}</span>
                </p>
              );
              return null;
            })}
          </div>
        )}

        {selectedTranslation && (
          <div className="pass-reader-attribution">
            {selectedTranslation.attribution && <p>{selectedTranslation.attribution}</p>}
            {selectedTranslation.provider === "ao" && selectedTranslation.licenseUrl && (
              <p>Translation source and licence: <a href={selectedTranslation.licenseUrl} target="_blank" rel="noreferrer">{selectedTranslation.title}</a>.</p>
            )}
            {selectedTranslation.provider === "youversion" && (
              <p>Scripture provided through YouVersion Platform. <a href="https://www.bible.com/" target="_blank" rel="noreferrer">Learn more</a>.</p>
            )}
          </div>
        )}
      </div>
      <p className="pass-reader-source-note">PASS Daily brings Bible editions from approved sources into one reading space. Available translations depend on each edition’s usage permissions.</p>
    </div>
  );
}
