"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ReadingDayCelebration, useReadingDayCelebration } from "../components/reading-day-celebration";
import WordStudy from "./word-study";
import KjvAudio from "./kjv-audio";
import BibleStudyTools from "./bible-study-tools";
import NkjvStudyReader from "./nkjv-study-reader";
import {onAuthStateChanged} from "firebase/auth";
import {getFirebaseAuth,getFirebaseDb} from "../../lib/firebase/client";
import {doc,onSnapshot,runTransaction,serverTimestamp} from "firebase/firestore";
import {getPlan} from "./journey-plans";
import {readingReferences} from "./reading-links";
import {today,validDate,validZone,type Enrollment} from "../../lib/reading-journeys";
import {usePrivateSync} from "../../lib/private-sync";

type Provider = "youversion" | "ao" | "apibible";
type Translation = {
  key: string;
  provider: Provider;
  id: string | number;
  title: string;
  abbreviation: string;
  attribution?: string;
  licenseUrl?: string;
};
type Book = { id: string; title: string; chapters: number; abbreviation?: string };
type PassageSelection = { bookId: string; chapter: number; first?: number; last?: number };
const bookAliases: Record<string,string[]> = {
 GEN:["gen","ge"], EXO:["ex","exod"], LEV:["lev"], NUM:["num"], DEU:["deut","dt"], JOS:["josh"], JDG:["judg"], RUT:["ruth"],
 "1SA":["1sam","1sa"],"2SA":["2sam","2sa"],"1KI":["1kings","1kgs","1ki"],"2KI":["2kings","2kgs","2ki"],"1CH":["1chron","1chr"],"2CH":["2chron","2chr"],
 PSA:["ps","psalm","psalms"], PRO:["prov"], ECC:["eccl"], SNG:["songofsolomon","songofsongs","song","sos"], ISA:["isa"], JER:["jer"], LAM:["lam"], EZK:["ezek"], DAN:["dan"],
 MAT:["matt","mt"], MRK:["mark","mk"], LUK:["luke","lk"], JHN:["john","jn","joh"], ACT:["acts"], ROM:["rom"], "1CO":["1cor","1corinthians"],"2CO":["2cor","2corinthians"],
 GAL:["gal"], EPH:["eph"], PHP:["phil","php"], COL:["col"],"1TH":["1thess"],"2TH":["2thess"],"1TI":["1tim"],"2TI":["2tim"], PHM:["philem"], HEB:["heb"], JAS:["james","jas"],"1PE":["1pet"],"2PE":["2pet"],"1JN":["1john","1jn"],"2JN":["2john","2jn"],"3JN":["3john","3jn"], REV:["rev","revelation"]
};
const normalizeBook=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,"");
function versionNames(t:Translation){
 const title=String(t.title||"");
 const initials=title.split(/[^a-zA-Z0-9]+/).filter(Boolean).map(word=>word[0]).join("");
 return [t.abbreviation,title,String(t.id),initials,...(t.key === "ao:eng_kjv" ? ["KJAV", "King James Version"] : [])].map(v=>normalizeBook(String(v||"")));
}
function findVersions(items:Translation[],query:string){
 const term=normalizeBook(query);
 return items.filter(t=>!term||versionNames(t).some(n=>n.includes(term)));
}
function parseReference(value:string,books:Book[]):PassageSelection|null{
 const m=value.trim().match(/^(.+?)\s*(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/i);
 if(!m)return null;
 const term=normalizeBook(m[1]);
 const matches=books.filter(b=>[b.title,b.id,b.abbreviation||"",...(bookAliases[b.id.toUpperCase()]||[])].some(a=>normalizeBook(a)===term));
 if(matches.length!==1)return null;
 const chapter=Number(m[2]),first=m[3]?Number(m[3]):undefined,last=m[4]?Number(m[4]):first;
 if(chapter<1||chapter>matches[0].chapters||(first!==undefined&&(first<1||!last||last<first||last>200)))return null;
 return {bookId:matches[0].id,chapter,first,last};
}
function parseUsfm(value:string,books:Book[]):PassageSelection|null{
 const m=value.match(/^([A-Z0-9]{3})\.(\d+)(?:\.(\d+)(?:-(\d+))?)?$/i);
 if(!m)return null;
 return parseReference(m[1]+" "+m[2]+(m[3]?":"+m[3]+(m[4]?"-"+m[4]:""):""),books);
}

type AoContentItem = {
  type: string;
  number?: number;
  content?: Array<string | { text?: string; poem?: number; wordsOfJesus?: boolean } | { heading?: string } | { lineBreak?: boolean } | { noteId?: number }>;
};

const initialCrossReferences:Record<string,string[]> = {"1PE.2.4":["PSA.118.22","ISA.28.16"],"1PE.2.5":["EPH.2.21","ROM.12.1"],"1PE.2.6":["ISA.28.16","ROM.9.33"],"1PE.2.7":["PSA.118.22","MAT.21.42"],"1PE.2.8":["ISA.8.14","ROM.9.33"],"1PE.2.9":["EXO.19.6","ISA.9.2","ISA.42.16","ACT.26.18","2CO.4.6"],"JHN.3.16":["ROM.5.8","1JN.4.9","JHN.3.36"],"GEN.1.1":["JHN.1.1","HEB.11.3"],"GEN.1.26":["GEN.5.1","JAS.3.9"]};
const YV_API = "https://api.youversion.com/v1";
const AO_API = "https://bible.helloao.org/api";
type ApiPassage = { content: string; copyright?: string; reference?: string; fumsToken?: string; format?: "html"|"text" };
async function apiBible<T>(params: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const response = await fetch("/api/bible?" + new URLSearchParams(params), { signal, cache: "no-store" });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "API.Bible is temporarily unavailable.");
  return payload as T;
}

function reportBibleView(token?: string) {
  if (!token || typeof window === "undefined") return;
  const w = window as Window & { fumsData?: IArguments[]; fums?: (...args: unknown[]) => void };
  w.fumsData = w.fumsData || [];
  w.fums = w.fums || function () { w.fumsData!.push(arguments); };
  if (!document.getElementById("pass-api-bible-fums")) {
    const script = document.createElement("script");
    script.id = "pass-api-bible-fums";
    script.src = "https://pkg.api.bible/fumsV3.min.js";
    script.async = true;
    script.onerror = () => script.remove();
    document.head.appendChild(script);
  }
  // Do not supply PASS Daily user IDs, names or email addresses.
  w.fums("trackView", token);
}

const VERSION_PREFERENCE_KEY = "passdaily:bible-translation:v1";

// Only choose from the available, licence-filtered catalogue. Prefer YouVersion
// KJV when available for whole-Bible search, then the open Authorized Version.
function preferredTranslation(items: Translation[], savedKey: string | null) {
  return items.find(item => item.key === savedKey)
    || items.find(item => item.key === "youversion:1")
    || items.find(item => item.key === "ao:eng_kjv")
    || items.find(item => /^(kjv|kjav|kingjamesversion|kingjamesauthorizedversion|authorizedkingjamesversion)$/.test(normalizeBook(item.abbreviation)) || /^(kingjamesversion|kingjamesauthorizedversion|authorizedkingjamesversion)$/.test(normalizeBook(item.title)))
    || items.find(item => item.key === "youversion:3034")
    || items.find(item => item.key === "ao:BSB")
    || items[0];
}

export default function PassDailyBibleReader() {
  const { event: celebrationEvent, celebrate } = useReadingDayCelebration();
  const appKey = process.env.NEXT_PUBLIC_YVP_APP_KEY;
  const [crossVerse,setCrossVerse]=useState<number|null>(null);
  const [crossText,setCrossText]=useState<Record<string,string>>({});
  const [crossIndex,setCrossIndex]=useState<{key:string;data:Record<string,string[]>;status:"loading"|"ready"|"error"}>({key:"",data:{},status:"loading"});
  const [crossLimit,setCrossLimit]=useState(10);
  const crossDialog=useRef<HTMLDialogElement>(null);
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [booksOwner, setBooksOwner] = useState("");
  const [bookId, setBookId] = useState("JHN");
  const [chapterNumber, setChapterNumber] = useState(3);
  const [planTask,setPlanTask]=useState<{key:string;ref:string;uid:string;scope:string;id:string;day:number}|null>(null);
  const [planUid,setPlanUid]=useState("");
  const [planMessage,setPlanMessage]=useState("");
  const [navigationMessage,setNavigationMessage]=useState("");
  useEffect(()=>{
    const p=new URLSearchParams(window.location.search),key=p.get("task"),ref=p.get("ref");
    if(!key||!ref||ref.length>150)return;
    const m=key.match(/^passdaily-chapter:([^:]+):((?:individual|group)-[A-Za-z0-9_-]{1,120}):(\d{1,3}):(.+)$/);
    if(!m||m[4]!==ref||Number(m[3])<1)return; // The active plan validates the actual day, including 365-day plans.
    setPlanTask({key,ref,uid:m[1],scope:"chapter:"+m[2]+":"+m[3],id:m[2],day:Number(m[3])});
    try{return onAuthStateChanged(getFirebaseAuth(),u=>setPlanUid(u?.emailVerified?u.uid:""),()=>setPlanUid(""))}catch{}
  },[]);
  const [planEnrollment,setPlanEnrollment]=useState<Enrollment|null>(null);
  const [planSaving,setPlanSaving]=useState(false);
  const localCompletionIntent=useRef<{key:string;day:number}|null>(null);
  const [planRetry,setPlanRetry]=useState(0);
  const taskEnrollmentId=planTask?.id||"";
  const taskOwner=planTask?.uid||"";
  useEffect(()=>{
    setPlanEnrollment(null);
    if(!taskEnrollmentId||planUid!==taskOwner)return;
    try{return onSnapshot(doc(getFirebaseDb(),"users",planUid,"enrollments",taskEnrollmentId),snap=>{
      const d=snap.data(),plan=getPlan(d?.planId);
      if(!d||!plan||plan.kind!=="reading"||!validDate(d.startDate)||!validZone(d.timeZone)||!Number.isInteger(d.completedDays)||d.completedDays<0||d.completedDays>plan.days.length){setPlanEnrollment(null);return;}
      setPlanEnrollment({...d,id:snap.id} as Enrollment);
    },()=>{setPlanEnrollment(null);setPlanMessage("Journey progress could not load. Please return to your journey and retry.");});}catch{setPlanMessage("Journey progress is unavailable.");}
  },[taskEnrollmentId,taskOwner,planUid]);
  const assignedPlan=getPlan(planEnrollment?.planId);
  const assignedDay=assignedPlan?.days.find(d=>d.day===planTask?.day);
  const assignedRefs=useMemo(()=>assignedDay?Array.from(new Set(readingReferences(assignedDay.reading))):[],[assignedDay]);
  const validPlanTask=planTask&&planUid===planTask.uid&&planEnrollment?.id===planTask.id&&assignedRefs.includes(planTask.ref)&&planTask.day<=planEnrollment.completedDays+1?planTask:null;
  const planWritable=!!validPlanTask&&!!planEnrollment&&validPlanTask.day===planEnrollment.completedDays+1&&today(planEnrollment.timeZone)>=planEnrollment.startDate;
  const chapterSync=usePrivateSync(planUid,validPlanTask?.scope||"",()=>{
    try{return validPlanTask?Object.fromEntries(assignedRefs.filter(ref=>localStorage.getItem("passdaily-chapter:"+planUid+":"+validPlanTask.id+":"+validPlanTask.day+":"+ref)==="1").map(ref=>[ref,"1"])):{}}catch{return {};}
  });
  const finishedDay=!!validPlanTask&&!!planEnrollment&&planEnrollment.completedDays>=validPlanTask.day;
  const allAssignedRead=assignedRefs.length>0&&assignedRefs.every(ref=>chapterSync.items[ref]==="1");
  useEffect(()=>{
    if(!planWritable||!validPlanTask||!assignedPlan||!allAssignedRead||chapterSync.status!=="synced")return;
    let active=true;
    setPlanSaving(true);
    const task=validPlanTask;
    const db=getFirebaseDb(),ref=doc(db,"users",planUid,"enrollments",task.id);
    void runTransaction(db,async tx=>{
      const [enrolled,chapters]=await Promise.all([tx.get(ref),tx.get(doc(db,"users",planUid,"privateSync",encodeURIComponent(task.scope)))]);
      const d=enrolled.data();
      if(!d||d.planId!==assignedPlan.id)throw Error("Missing enrollment");
      if(d.completedDays>=task.day)return false;
      if(!assignedRefs.every(ref=>chapters.data()?.entries?.[ref]==="1"))throw Error("Chapter progress not synced");
      if(d.completedDays!==task.day-1||!validDate(d.startDate)||!validZone(d.timeZone)||today(d.timeZone)<d.startDate)throw Error("Day unavailable");
      tx.update(ref,{completedDays:task.day,updatedAt:serverTimestamp()});
      return true;
    }).then(completed=>{if(completed)celebrate(task.day,false,planUid+":"+task.id+":"+task.day);if(active)setPlanMessage("Day complete! Your reading progress is saved.");}).catch(()=>{if(active)setPlanMessage("Could not save the completed day. Please retry.")}).finally(()=>{if(active)setPlanSaving(false)});
    return()=>{active=false;};
  },[planWritable,validPlanTask,assignedPlan,allAssignedRead,chapterSync.status,planUid,planRetry,assignedRefs,celebrate]);
  useEffect(()=>{
    if(!finishedDay||!validPlanTask)return;
    setPlanSaving(false);
    const key=planUid+":"+validPlanTask.id+":"+validPlanTask.day;
    if(localCompletionIntent.current?.key===key){
      celebrate(validPlanTask.day,false,key);
      localCompletionIntent.current=null;
    }
  },[finishedDay,validPlanTask,planUid,celebrate]);
  const [chapterData, setChapterData] = useState<any>(null);
  const [yvPassage, setYvPassage] = useState<{ content: string; reference?: string } | null>(null);
  const [apiPassage, setApiPassage] = useState<ApiPassage | null>(null);
  const [apiCatalogueError, setApiCatalogueError] = useState("");
  const [loadingVersions, setLoadingVersions] = useState(true);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [loadedPassageKey,setLoadedPassageKey]=useState("");
  const [error, setError] = useState("");
  const [versionQuery,setVersionQuery]=useState("");
  const [readerTool,setReaderTool]=useState<"search"|"audio"|"study"|"references"|null>(null);
  const readerStart=useRef<HTMLDivElement>(null);
  function jumpToReading(){readerStart.current?.scrollIntoView({block:"start",behavior:"instant" as ScrollBehavior});}
  function closeTools(){setReaderTool(null);}
  function toggleTool(tool:"search"|"audio"|"study"|"references"){setReaderTool(current=>current===tool?null:tool);}
  const [scriptureQuery,setScriptureQuery]=useState("");
  const [verseRange,setVerseRange]=useState<{first:number;last:number}|null>(null);
  const [searchResults,setSearchResults]=useState<string[]>([]);
  const [searchMessage,setSearchMessage]=useState("");
  const [searchBusy,setSearchBusy]=useState(false);
  const [searchToken,setSearchToken]=useState("");
  const [submittedQuery,setSubmittedQuery]=useState("");
  const searchRequest=useRef<AbortController|null>(null);
  const initialPassageHandled=useRef(false);
  const locationRef=useRef({bookId,chapterNumber});
  locationRef.current={bookId,chapterNumber};
  const filteredTranslations=useMemo(()=>findVersions(translations,versionQuery),[translations,versionQuery]);

  const selectedTranslation = useMemo(
    () => translations.find((item) => item.key === selectedKey),
    [translations, selectedKey],
  );

  useEffect(() => {
    let active = true;
    const catalogueController=new AbortController();
    async function loadTranslations() {
      setLoadingVersions(true);
      const results: Translation[] = [];
      let savedKey: string | null = null;
      try { savedKey = window.localStorage.getItem(VERSION_PREFERENCE_KEY); } catch { /* Private browsing may disable storage. */ }
      let chosen=false;
      function publish(final=false){
        if(!active)return;
        const unique=Array.from(new Map(results.map(item=>[item.key,item])).values()).sort((a,b)=>a.title.localeCompare(b.title));
        setTranslations(unique);
        if(!chosen){
          const early=unique.find(item=>item.key===(savedKey||(appKey?"youversion:1":"ao:eng_kjv")));
          const preferred=early||(final?preferredTranslation(unique,savedKey):undefined);
          if(preferred){chosen=true;setSelectedKey(preferred.key);setLoadingVersions(false);}
        }
        if(final){if(!unique.length)setError("Bible editions are temporarily unavailable. Please try again shortly.");setLoadingVersions(false);}
      }

      const aoRequest = fetch(`${AO_API}/available_translations.json`,{signal:catalogueController.signal})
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
            abbreviation: item.id === "eng_kjv" ? "KJV" : item.shortName || item.abbreviation || item.id,
            attribution: item.licenseNotice || item.licenseNotes || undefined,
            licenseUrl: item.licenseUrl || item.website || undefined,
          }));
          publish();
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
                headers: { "X-YVP-App-Key": appKey },signal:catalogueController.signal,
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
              publish();
              pageToken = payload.next_page_token || "";
            } while (pageToken);
          })()
        : Promise.resolve();

      const apiRequest = apiBible<{translations: Translation[]}>({op:"catalogue"},catalogueController.signal)
        .then(payload => {results.push(...payload.translations);publish();})
        .catch(() => { if(active) setApiCatalogueError("Additional API.Bible editions are temporarily unavailable."); });
      await Promise.allSettled([aoRequest, yvRequest, apiRequest]);
      publish(true);
    }
    loadTranslations();
    return () => { active = false; catalogueController.abort(); };
    // Load the catalogue once for this app key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appKey]);

  useEffect(() => {
    if (!selectedTranslation) return;
    let active = true;
    setLoadingBooks(true);
    setBooks([]);
    setError("");
    setChapterData(null);
    setYvPassage(null);
    setApiPassage(null);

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
            abbreviation: item.abbreviation,
            chapters: (item.chapters || []).length,
          }));
        } else if (translation.provider === "apibible") {
          const payload = await apiBible<{books: Book[]}>({op:"books",id:String(translation.id)});
          nextBooks = payload.books;
        } else {
          const response = await fetch(`${AO_API}/${translation.id}/books.json`);
          if (!response.ok) throw new Error("Books for this open edition could not be loaded.");
          const payload = await response.json();
          nextBooks = (payload.books || []).map((item: any) => ({
            id: item.id,
            title: item.commonName || item.name || item.id,
            abbreviation: item.abbreviation,
            chapters: item.numberOfChapters || 1,
          }));
        }
        if (!active) return;
        setBooks(nextBooks);
        setBooksOwner(translation.key);
        const previous=locationRef.current;
        const requested=!initialPassageHandled.current?new URLSearchParams(window.location.search).get("ref"):null;
        const passage=requested?parseReference(requested,nextBooks):null;
        if(nextBooks.length)initialPassageHandled.current=true;
        const preferredBook = (passage?nextBooks.find(item=>item.id===passage.bookId):undefined) || nextBooks.find((item) => item.id === previous.bookId) || nextBooks.find((item) => item.id === "JHN") || nextBooks[0];
        if (preferredBook) {
          setBookId(preferredBook.id);
          setChapterNumber(passage?passage.chapter:preferredBook.id===previous.bookId?Math.min(previous.chapterNumber,preferredBook.chapters):1);
          if(passage)setVerseRange(passage.first&&passage.last?{first:passage.first,last:passage.last}:null);
          else if(preferredBook.id!==previous.bookId)setVerseRange(null);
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
  const passageKey=selectedKey+":"+bookId+":"+chapterNumber+":"+(verseRange?verseRange.first+"-"+verseRange.last:"all");
  const planIndex=validPlanTask?assignedRefs.findIndex(ref=>{const target=parseReference(ref,books);return target&&target.bookId===bookId&&target.chapter===chapterNumber&&(target.first||0)===(verseRange?.first||0)&&(target.last||0)===(verseRange?.last||0)}):-1;
  const currentPlanRef=planIndex>=0?assignedRefs[planIndex]:"";
  const planRead=!!currentPlanRef&&(finishedDay||chapterSync.items[currentPlanRef]==="1");
  const passageReady=loadedPassageKey===passageKey&&!loadingChapter&&!loadingBooks&&!!(yvPassage?.content||apiPassage?.content||chapterData?.chapter?.content);
  const passageLoading=loadingVersions||loadingBooks||loadingChapter||(!error&&!!selectedTranslation&&!!selectedBook&&loadedPassageKey!==passageKey);

  useEffect(() => {
    if (!selectedTranslation || !selectedBook || loadingBooks || booksOwner !== selectedTranslation.key) return;
    let active = true;
    const controller = new AbortController();
    setLoadingChapter(true);
    setLoadedPassageKey("");
    setError("");
    setChapterData(null);
    setYvPassage(null);
    setApiPassage(null);

    const translation = selectedTranslation;
    async function loadChapter() {
      try {
        if (translation.provider === "youversion") {
          if (!appKey) throw new Error("The YouVersion connection is not configured.");
          const passageId = `${bookId}.${chapterNumber}`+(verseRange?`.`+verseRange.first+(verseRange.last!==verseRange.first?"-"+verseRange.last:""):"");
          const response = await fetch(
            `${YV_API}/bibles/${translation.id}/passages/${encodeURIComponent(passageId)}?format=html&include_headings=true&include_notes=true`,
            { headers: { "X-YVP-App-Key": appKey }, signal:controller.signal },
          );
          if (!response.ok) throw new Error("This passage could not be loaded from YouVersion. The edition may not be licensed for this app.");
          const payload = await response.json();
          if (active) setYvPassage(payload);
        } else if (translation.provider === "apibible") {
          const params: Record<string,string> = {op:"passage",id:String(translation.id),chapter:bookId+"."+chapterNumber};
          params.study="1";
          if(verseRange){params.first=String(verseRange.first);params.last=String(verseRange.last);}
          const payload = await apiBible<ApiPassage>(params,controller.signal);
          if(active){setApiPassage(payload);reportBibleView(payload.fumsToken);}
        } else {
          const response = await fetch(`${AO_API}/${translation.id}/${bookId}/${chapterNumber}.json`,{signal:controller.signal});
          if (!response.ok) throw new Error("This chapter could not be loaded from the open Bible source.");
          const payload = await response.json();
          if (active) setChapterData(payload);
        }
        if(active)setLoadedPassageKey(passageKey);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load this chapter.");
      } finally {
        if (active) setLoadingChapter(false);
      }
    }
    loadChapter();
    return () => { active = false; controller.abort(); };
  }, [selectedTranslation, selectedBook, bookId, chapterNumber, appKey, verseRange, loadingBooks, booksOwner]);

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
      if ("heading" in part && part.heading) return <strong key={index} data-non-scripture="true">{part.heading}</strong>;
      return null;
    });
  }

  function markPlanRead(){
    if(!planWritable||!currentPlanRef||!passageReady||planRead||chapterSync.status==="loading")return false;
    if(!chapterSync.write({[currentPlanRef]:"1"})){setPlanMessage("Chapter progress could not be stored locally. Check your connection and retry.");return false;}
    if(validPlanTask&&assignedRefs.every(ref=>ref===currentPlanRef||chapterSync.items[ref]==="1")){
      localCompletionIntent.current={key:planUid+":"+validPlanTask.id+":"+validPlanTask.day,day:validPlanTask.day};
    }
    setPlanMessage("");return true;
  }
  function nextReading(){
    if(planIndex<0)return;
    if(!passageReady)return;
    if(planWritable&&!planRead&&!markPlanRead())return;
    const next=assignedRefs.find((ref,i)=>i>planIndex&&chapterSync.items[ref]!=="1")||assignedRefs.find((ref,i)=>i!==planIndex&&chapterSync.items[ref]!=="1");
    if(next&&planWritable){const target=parseReference(next,books);if(target)goToPassage(target);else setPlanMessage("The next assigned passage is unavailable in this edition. Try another translation.");}
  }
  function previousReading(){
    if(planIndex>0){const target=parseReference(assignedRefs[planIndex-1],books);if(target)goToPassage(target);return;}
    changeChapter(chapterNumber-1);
  }
  // A completed plan day never falls through to ordinary chapter navigation.
  // Use the saved enrollment rather than the displayed chapter to select the next day.
  const nextPlanDay=finishedDay&&assignedPlan&&planEnrollment
    ? assignedPlan.days.find(day=>day.day===planEnrollment.completedDays+1):undefined;
  const nextPlanRef=nextPlanDay?readingReferences(nextPlanDay.reading)[0]:"";
  const planFinished=finishedDay&&!!assignedPlan&&!!planEnrollment&&planEnrollment.completedDays>=assignedPlan.days.length;
  const waitingForDaySave=planWritable&&allAssignedRead;
  const planNextLabel=finishedDay
    ? (nextPlanDay?"Start Day "+nextPlanDay.day+" →":planFinished?"View My Journey →":"Reading Day Complete")
    : validPlanTask&&planWritable
      ? waitingForDaySave
        ? (chapterSync.status==="local"?"Waiting for Sync…":planSaving||chapterSync.status!=="synced"?"Saving Day "+validPlanTask.day+"…":"Save Day "+validPlanTask.day+" →")
        : planIndex<0?"Return to Assigned Reading →":!planRead?"Mark as Read & Next →":"Next Assigned Passage →"
      : validPlanTask?"Reading Not Yet Available":planTask?"Connecting to Journey…":"Next →";
  const ordinaryNextDisabled=!selectedBook||(chapterNumber>=selectedBook.chapters&&books[books.length-1]?.id===bookId);
  const nextDisabled=finishedDay
    ? (!planFinished&&(!nextPlanDay||!nextPlanRef||loadingBooks||!selectedBook||planSaving))
    : validPlanTask&&planWritable
      ? waitingForDaySave
        ? planSaving||chapterSync.status!=="synced"
        : !selectedBook||!passageReady||chapterSync.status==="loading"||planSaving
      : !!planTask||ordinaryNextDisabled;

  function returnToAssignedReading(){
    const reference=assignedRefs.find(ref=>chapterSync.items[ref]!=="1");
    const target=reference&&parseReference(reference,books);
    if(target){setNavigationMessage("");goToPassage(target);}
    else setNavigationMessage("The next assigned passage is unavailable in this edition. Try another translation.");
  }
  function startNextPlanDay(){
    if(!validPlanTask||!planEnrollment||!finishedDay)return;
    if(planFinished){
      window.location.assign("/the-word/my-journey?enrollment="+encodeURIComponent(validPlanTask.id));return;
    }
    if(!nextPlanDay||!nextPlanRef)return;
    const target=parseReference(nextPlanRef,books);
    if(!target){setNavigationMessage("This reading is unavailable in the selected edition. Please choose another Bible translation.");return;}
    const day=nextPlanDay.day,uid=validPlanTask.uid,id=validPlanTask.id;
    const key="passdaily-chapter:"+uid+":"+id+":"+day+":"+nextPlanRef;
    const url="/bible?ref="+encodeURIComponent(nextPlanRef)+"&task="+encodeURIComponent(key);
    // Keep the current translation and book catalogue; change the tracked task and
    // its private chapter-sync scope before letting the reader mark any passage.
    window.history.replaceState(window.history.state,"",url);
    localCompletionIntent.current=null;
    setPlanMessage("");setNavigationMessage("");setPlanSaving(false);
    setPlanTask({key,ref:nextPlanRef,uid,id,day,scope:"chapter:"+id+":"+day});
    goToPassage(target);
  }
  function advance(){
    if(nextDisabled)return;
    if(finishedDay){startNextPlanDay();return;}
    if(validPlanTask&&planWritable){
      if(waitingForDaySave){setPlanRetry(n=>n+1);return;}
      if(planIndex<0){returnToAssignedReading();return;}
      nextReading();return;
    }
    if(!planTask)changeChapter(chapterNumber+1);
  }
  function changeChapter(next: number) {
    if (!selectedBook) return;
    const index=books.findIndex(b=>b.id===bookId);
    if(next<1){const previous=books[index-1];if(!previous)return;setBookId(previous.id);setChapterNumber(previous.chapters);}
    else if(next>selectedBook.chapters){const following=books[index+1];if(!following)return;setBookId(following.id);setChapterNumber(1);}
    else setChapterNumber(next);
    setVerseRange(null);setNavigationMessage("");closeTools();jumpToReading();
  }

  function goToPassage(p:PassageSelection){
    setBookId(p.bookId);setChapterNumber(p.chapter);setVerseRange(p.first&&p.last?{first:p.first,last:p.last}:null);setNavigationMessage("");
    searchRequest.current?.abort();setSearchBusy(false);setSearchResults([]);setSearchToken("");setSearchMessage("");closeTools();jumpToReading();
  }
  function changeVersion(key:string){
    if (!translations.some(item => item.key === key)) return;
    try { window.localStorage.setItem(VERSION_PREFERENCE_KEY, key); } catch { /* The choice remains available for this session. */ }
    searchRequest.current?.abort();setNavigationMessage("");setSelectedKey(key);setSearchResults([]);setSearchMessage("");setSearchToken("");setSearchBusy(false);setVersionQuery("");closeTools();jumpToReading();
  }
  function searchVersion(query:string){
    setVersionQuery(query);
    const term=normalizeBook(query);
    if(term.length<2)return;
    const matches=findVersions(translations,query);
    const exact=matches.filter(t=>versionNames(t).some(n=>n===term));
    // An exact unique version can be opened immediately. Ambiguous abbreviations
    // retain an explicit result list so a different edition is never guessed.
    if(exact.length===1)changeVersion(exact[0].key);
  }
  function submitVersionSearch(){
    if(filteredTranslations.length===1)changeVersion(filteredTranslations[0].key);
  }
  async function searchScripture(more=false){
    const q=(more?submittedQuery:scriptureQuery).trim();
    if(!q||!selectedTranslation||loadingBooks)return;
    if(!more){
      searchRequest.current?.abort();setSearchBusy(false);setSearchResults([]);setSearchToken("");setSearchMessage("");setSubmittedQuery(q);
      const direct=parseReference(q,books);
      if(direct){goToPassage(direct);return;}
      if(selectedTranslation.provider==="ao"){
        const items=(chapterData?.chapter?.content||[]) as AoContentItem[];
        const results=items.filter(i=>i.type==="verse"&&i.number&&(i.content||[]).map(p=>typeof p==="string"?p:"text" in p?p.text||"":"").join("").toLowerCase().includes(q.toLowerCase())).map(i=>bookId+"."+chapterNumber+"."+i.number);
        setSearchResults(results);setSearchMessage(results.length?"Matches in the current chapter.":"No matches in this chapter. Select a YouVersion or API.Bible edition for a whole-Bible search.");return;
      }
    }
    if(selectedTranslation.provider==="ao" || (selectedTranslation.provider==="youversion"&&!appKey))return;
    const controller=new AbortController();searchRequest.current?.abort();searchRequest.current=controller;
    setSearchBusy(true);
    try{
      if(selectedTranslation.provider==="apibible"){
        const data=await apiBible<{refs:string[];nextOffset:string;fumsToken?:string}>({op:"search",id:String(selectedTranslation.id),query:q,offset:more?searchToken:"0"},controller.signal);
        if(controller.signal.aborted)return;
        setSearchResults(prev=>Array.from(new Set(more?[...prev,...data.refs]:data.refs)));
        setSearchToken(data.nextOffset||"");setSearchMessage(data.refs.length?"Select a result to read the passage.":more?"No more results.":"No matching passages were returned.");
        reportBibleView(data.fumsToken);
        return;
      }
      const params=new URLSearchParams({query:q,bible_id:String(selectedTranslation.id),page_size:"15"});
      if(more&&searchToken)params.set("page_token",searchToken);
      const response=await fetch(YV_API+"/search-verses?"+params,{headers:{"X-YVP-App-Key":appKey!},signal:controller.signal});
      if(!response.ok)throw Error("Search is temporarily unavailable for this edition. Try another version or enter a book, chapter and verse.");
      const data=await response.json();
      if(controller.signal.aborted)return;
      const refs=(Array.isArray(data.verses)?data.verses:[]).map((v:{reference?:string})=>v.reference).filter((v:unknown):v is string=>typeof v==="string");
      setSearchResults(prev=>Array.from(new Set(more?[...prev,...refs]:refs)));setSearchToken(data.next_page_token||"");setSearchMessage(refs.length?"Select a result to read the passage.":more?"No more results.":"No matching passages were returned.");
    }catch(err){if(!controller.signal.aborted)setSearchMessage(err instanceof Error?err.message:"Scripture search is temporarily unavailable.");}
    finally{if(!controller.signal.aborted)setSearchBusy(false);}
  }
  const crossChapterKey=bookId.toUpperCase()+"."+chapterNumber;
  const chapterCrossReferences=crossIndex.key===crossChapterKey&&crossIndex.status==="ready"?crossIndex.data:Object.fromEntries(Object.entries(initialCrossReferences).filter(([key])=>key.startsWith(crossChapterKey+".")).map(([key,refs])=>[key.split(".")[2],refs]));
  const crossOptions=Object.keys(chapterCrossReferences).map(Number).filter(v=>!verseRange||(v>=verseRange.first&&v<=verseRange.last)).sort((a,b)=>a-b);
  const currentCrossReferences=crossVerse===null?[]:chapterCrossReferences[String(crossVerse)]||[];
  useEffect(()=>{
    if(!passageReady)return;
    const controller=new AbortController();
    setCrossIndex({key:crossChapterKey,data:{},status:"loading"});
    if(!/^[A-Z0-9]{3}\.\d+$/.test(crossChapterKey))return;
    fetch("/cross-references/"+crossChapterKey+".json",{signal:controller.signal})
      .then(response=>{if(!response.ok)throw Error("References unavailable");return response.json() as Promise<Record<string,string[]>>})
      .then(data=>{if(!controller.signal.aborted)setCrossIndex({key:crossChapterKey,data,status:"ready"})})
      .catch(()=>{if(!controller.signal.aborted)setCrossIndex({key:crossChapterKey,data:{},status:"error"})});
    return ()=>controller.abort();
  },[crossChapterKey,passageReady]);
  useEffect(()=>{setCrossVerse(null);setCrossText({});},[bookId,chapterNumber,selectedKey,verseRange]);
  useEffect(()=>{if(crossVerse!==null&&!crossDialog.current?.open)crossDialog.current?.showModal();},[crossVerse]);
  function openCross(verse:number){setCrossText({});setCrossLimit(10);setCrossVerse(verse);}
  async function previewCross(ref:string){
    setCrossText(old=>({...old,[ref]:"Loading KJV…"}));
    const [start,end]=ref.split("-");
    const [book,chapter,verse]=start.split(".");
    const [endBook,endChapter,endVerse]=(end||start).split(".");
    const sameChapter=book===endBook&&chapter===endChapter;
    const first=Number(verse), last=sameChapter?Math.min(Number(endVerse),first+9):first;
    try{
      const response=await fetch(AO_API+"/eng_kjv/"+book+"/"+chapter+".json");
      if(!response.ok)throw Error();
      const data=await response.json();
      const value=(data.chapter.content as AoContentItem[]).filter(i=>i.type==="verse"&&i.number!==undefined&&i.number>=first&&i.number<=last).map(i=>i.number+" "+i.content?.map(p=>typeof p==="string"?p:"text" in p?p.text||"":"").join("")).join(" ");
      setCrossText(old=>({...old,[ref]:value?value+(!sameChapter||last<Number(endVerse)?" … (Open passage to continue.)":""):"Preview unavailable."}));
    }catch{setCrossText(old=>({...old,[ref]:"Preview unavailable. Open the reference to read it."}));}
  }
  function crossLabel(ref:string){
    const [start,end]=ref.split("-");
    if(!end)return friendlyReference(start);
    const [a,b]=start.split("."),[x,y,z]=end.split(".");
    return friendlyReference(start)+"–"+(a===x&&b===y?z:a===x?y+":"+z:friendlyReference(end));
  }
  function crossLink(ref:string){
    const [start,end]=ref.split("-");
    if(end&&start.split(".").slice(0,2).join(".")===end.split(".").slice(0,2).join("."))return crossLabel(ref);
    return friendlyReference(start);
  }
  function friendlyReference(ref:string){
    const [id,chapter,verse]=ref.split(".");
    const name=books.find(b=>b.id.toUpperCase()===id.toUpperCase())?.title||id;
    return name+" "+chapter+(verse?":"+verse:"");
  }

  return (
    <div className="pass-unified-reader">
      <ReadingDayCelebration event={celebrationEvent}/>
      <div ref={readerStart} className="pass-reader-start">
        <div className="pass-reader-toolbar pass-compact-toolbar" aria-label="Choose Bible passage">
          <label><span>Translation</span><select aria-label="Bible translation" id="bible-version-select" value={selectedKey} onChange={event=>changeVersion(event.target.value)} disabled={loadingVersions||translations.length===0}>
            {loadingVersions&&<option value="">Loading…</option>}
            {translations.map(item=><option key={item.key} value={item.key}>{item.abbreviation} — {item.title}</option>)}
          </select></label>
          <label><span>Book</span><select aria-label="Bible book" value={bookId} onChange={event=>{goToPassage({bookId:event.target.value,chapter:1})}} disabled={loadingBooks||!books.length}>
            {books.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
          </select></label>
          <label className="pass-chapter-select"><span>Chapter</span><select aria-label="Bible chapter" value={chapterNumber} onChange={event=>changeChapter(Number(event.target.value))} disabled={!selectedBook}>
            {Array.from({length:selectedBook?.chapters||1},(_,index)=>index+1).map(number=><option key={number} value={number}>{number}</option>)}
          </select></label>
        </div>
        <div className="pass-reader-actions" aria-label="Reader tools">
          <button type="button" aria-expanded={readerTool==="search"} aria-controls="pass-reader-tool-panel" onClick={()=>toggleTool("search")}>Search</button>
          <button type="button" aria-expanded={readerTool==="audio"} aria-controls="pass-reader-tool-panel" disabled={!selectedBook} onClick={()=>toggleTool("audio")}>Audio</button>
          <button type="button" aria-expanded={readerTool==="study"} aria-controls="pass-reader-tool-panel" disabled={!selectedBook} onClick={()=>toggleTool("study")}>Word Study</button>
          <button type="button" aria-expanded={readerTool==="references"} aria-controls="pass-reader-tool-panel" disabled={!selectedBook} onClick={()=>toggleTool("references")}>References</button>
        </div>
      </div>
      <div id="pass-reader-tool-panel" className="pass-reader-tool-panel" hidden={!readerTool}>
        {readerTool==="search"&&<>
      <form className="pass-scripture-search" onSubmit={e=>{e.preventDefault();void searchScripture()}}>
        <label htmlFor="scripture-search">Search Scripture</label>
        <div><input id="scripture-search" type="search" placeholder="John 3:16 or be still and know" maxLength={100} value={scriptureQuery} onChange={e=>{searchRequest.current?.abort();setScriptureQuery(e.target.value);setSearchResults([]);setSearchToken("");setSearchMessage("");setSearchBusy(false)}}/><button type="submit" disabled={searchBusy||loadingBooks||!scriptureQuery.trim()||!selectedTranslation}>{searchBusy?"Searching…":"Search"}</button></div>
        <small>{selectedTranslation?.provider==="ao"?"Reference lookup or search text in the current chapter. For whole-Bible search, choose a YouVersion or API.Bible edition.":"Search a reference, verse, phrase or topic in the selected translation."}</small>
      </form>
      {(searchMessage||searchResults.length>0)&&<div className="pass-scripture-results" aria-live="polite"><p>{searchMessage}</p><div>{searchResults.map(ref=><button key={ref} type="button" onClick={()=>{const p=parseUsfm(ref,books);if(p)goToPassage(p);else setSearchMessage("This result is not supported in the selected edition.")}}>{friendlyReference(ref)}</button>)}</div>{searchToken&&<button type="button" className="pass-more-results" onClick={()=>void searchScripture(true)} disabled={searchBusy}>Load More Results</button>}</div>}

          <div className="pass-version-picker pass-compact-version-search">
          <label htmlFor="bible-version-search" className="pass-version-search-label">Find a Version</label>
          <input id="bible-version-search" type="search" placeholder="KJV, NIV, NLT, MSG…" value={versionQuery} onChange={e=>searchVersion(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();submitVersionSearch()}}} disabled={loadingVersions}/>
          {versionQuery.trim()&&<div className="pass-version-matches" aria-live="polite">
            {!filteredTranslations.length?<p>No available version matches. Try its full name or another translation.</p>:<><p>{filteredTranslations.length} matching version{filteredTranslations.length===1?"":"s"} · choose one to open</p>{filteredTranslations.map(item=><button type="button" key={item.key} onClick={()=>changeVersion(item.key)} aria-pressed={selectedKey===item.key}><strong>{item.abbreviation}</strong><span>{item.title}</span><small>{item.provider==="youversion"?"YouVersion":item.provider==="apibible"?"API.Bible":"Open Bible"}</small></button>)}</>}
          </div>}

          </div>
        </>}
        {readerTool==="audio"&&selectedBook&&<KjvAudio initiallyOpen key={selectedKey+":"+bookId+":"+chapterNumber+":"+(verseRange?.first||"all")+":"+(verseRange?.last||"all")} bookId={bookId.toUpperCase()} bookTitle={selectedBook.title} chapter={chapterNumber} first={verseRange?.first} last={verseRange?.last} bibleId={selectedTranslation?.provider==="youversion"?Number(selectedTranslation.id):1} version={selectedTranslation?.provider==="youversion"?selectedTranslation.abbreviation:"KJV"}/>}
        {readerTool==="study"&&selectedBook && <WordStudy initiallyOpen key={bookId+":"+chapterNumber} bookId={bookId.toUpperCase()} bookTitle={selectedBook.title} chapter={chapterNumber} firstVerse={verseRange?.first}/>}
                {readerTool==="references"&&<div className="pass-compact-reference-panel">
          <label htmlFor="pass-cross-verse" style={{fontWeight:600}}>{apiPassage?.format==="html"?"Additional related Scriptures":"Cross-references"}</label>
          <select id="pass-cross-verse" value="" disabled={!passageReady||!crossOptions.length} onChange={e=>{if(e.target.value)openCross(Number(e.target.value))}}>
            <option value="">{crossOptions.length?"Choose a verse":crossIndex.key!==crossChapterKey||crossIndex.status==="loading"?"Loading references…":crossIndex.status==="error"?"References unavailable":"No related verses"}</option>
            {crossOptions.map(v=><option key={v} value={v}>Verse {v} ({chapterCrossReferences[String(v)].length})</option>)}
          </select>
        </div>}
      </div>
      <div className="pass-reader-reading-area">
        <div className="pass-reader-navigation">
          <button type="button" onClick={previousReading} disabled={!selectedBook || (chapterNumber <= 1 && books[0]?.id===bookId)}>← Previous</button>
          <div>
            <p className="eyebrow">{selectedTranslation?selectedTranslation.abbreviation+" · "+selectedTranslation.title:"READ THE WORD"}</p>
            <h3>{selectedBook?.title || "Preparing Your Bible"} {selectedBook ? chapterNumber : ""}{verseRange?":"+verseRange.first+(verseRange.last!==verseRange.first?"–"+verseRange.last:""):""}</h3>{verseRange&&<button type="button" onClick={()=>{setVerseRange(null);closeTools();jumpToReading()}}>Show Whole Chapter</button> }
          </div>
          <button type="button" onClick={advance} disabled={nextDisabled} className={finishedDay?"pass-reader-start-day":undefined}>{planNextLabel}</button>
        </div>

        {navigationMessage&&<p className="pass-reader-message" role="status">{navigationMessage}</p>}
        {passageLoading && (
          <div className="pass-reader-message" role="status">Loading Scripture…</div>
        )}
        {error && <div className="pass-reader-error" role="alert">{error}</div>}


        {passageReady && selectedTranslation && selectedBook && <BibleStudyTools key={selectedKey+":"+bookId+":"+chapterNumber+":"+(verseRange?verseRange.first+"-"+verseRange.last:"all")} scope={selectedKey+":"+bookId+":"+chapterNumber+":"+(verseRange?verseRange.first+"-"+verseRange.last:"all")} reference={selectedBook.title+" "+chapterNumber+(verseRange?":"+verseRange.first+(verseRange.last!==verseRange.first?"-"+verseRange.last:""):"")+" ("+selectedTranslation.abbreviation+")"} attribution={String(apiPassage?.copyright||selectedTranslation.attribution||"")} chapterReference={selectedBook.title+" "+chapterNumber} version={selectedTranslation.abbreviation}>
        {!loadingChapter && yvPassage?.content && selectedTranslation?.provider === "youversion" && (
          <div className="pass-yv-content" data-yv-sdk="" data-slot="yv-bible-renderer" dangerouslySetInnerHTML={{ __html: yvPassage.content }} />
        )}

        {!loadingChapter && apiPassage?.content && selectedTranslation?.provider === "apibible" && (
          apiPassage.format==="html"?<NkjvStudyReader key={selectedKey+":"+bookId+":"+chapterNumber+":"+(verseRange?.first||"all")} html={apiPassage.content} chapter={bookId.toUpperCase()+"."+chapterNumber} bookTitle={selectedBook?.title||bookId} editionId={String(selectedTranslation.id)} version={selectedTranslation.abbreviation} copyright={apiPassage.copyright} onView={reportBibleView}/>:<div className="pass-ao-content" style={{whiteSpace:"pre-wrap",lineHeight:1.9}}>{apiPassage.content}</div>
        )}

        {!loadingChapter && chapterData?.chapter?.content && selectedTranslation?.provider === "ao" && (
          <div className="pass-ao-content">
            {(chapterData.chapter.content as AoContentItem[]).map((item, index) => {
              if(verseRange&&(item.type!=="verse"||!item.number||item.number<verseRange.first||item.number>verseRange.last))return null;
              if (item.type === "heading") return <h4 className="pass-ao-heading" key={index}>{(item.content || []).join(" ")}</h4>;
              if (item.type === "line_break") return <div className="pass-ao-paragraph-break" key={index} />;
              if (item.type === "verse") return (
                <p className="pass-ao-verse" data-pass-verse={item.number} key={index}>
                  <sup>{item.number}</sup>
                  <span data-scripture-text="true">{renderAoVerseContent(item.content)}</span>{chapterCrossReferences[String(item.number)]&&<button type="button" aria-label={"Cross-references for verse "+item.number} onClick={()=>{if(item.number)openCross(item.number)}} style={{display:"inline-flex",verticalAlign:"middle",padding:4,marginLeft:4,border:0,background:"transparent",color:"#52765b"}}><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M6 8h12M6 12h8"/></svg></button>}
                </p>
              );
              return null;
            })}
          </div>
        )}

        </BibleStudyTools>}
         {validPlanTask&&<div style={{margin:"20px 0",padding:16,border:"1px solid #d1dfd3",borderRadius:12}}><strong>Reading journey · Day {validPlanTask.day}</strong><p>{finishedDay?assignedRefs.length:assignedRefs.filter(ref=>chapterSync.items[ref]==="1").length}/{assignedRefs.length} assigned passages complete</p><progress value={finishedDay?assignedRefs.length:assignedRefs.filter(ref=>chapterSync.items[ref]==="1").length} max={assignedRefs.length}/>{currentPlanRef&&passageReady&&<div><button type="button" className="button button-primary" disabled={planRead||!planWritable||chapterSync.status==="loading"||planSaving} onClick={markPlanRead}>{planRead?"✓ Reading completed":"Mark as Read"}</button></div>}{finishedDay?<p role="status">✓ Day {validPlanTask.day} complete. Your reading progress is saved.</p>:<p role="status">{planSaving?"Saving completed day…":chapterSync.status==="synced"?"Progress synced":chapterSync.status==="pending"?"Syncing progress…":chapterSync.status==="loading"?"Connecting to your journey…":"Progress saved locally; cloud sync unavailable."}</p>}{planMessage&&!finishedDay&&<p role="status">{planMessage}</p>}{planWritable&&allAssignedRead&&chapterSync.status==="synced"&&!planSaving&&!finishedDay&&<button type="button" onClick={()=>setPlanRetry(n=>n+1)}>Retry saving day</button>}<a href={"/the-word/my-journey?enrollment="+encodeURIComponent(validPlanTask.id)}>Return to My Reading Journey</a></div>}
        {crossVerse!==null&&<dialog ref={crossDialog} onClose={()=>setCrossVerse(null)} aria-label="Scripture cross-references" style={{position:"fixed",inset:"auto 0 0",margin:"0 auto",width:"min(100%,640px)",maxHeight:"75vh",overflowY:"auto",border:"1px solid #d1dfd3",borderRadius:"24px 24px 0 0",padding:24,background:"#fff",color:"#213b2a"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><h3>{selectedBook?.title} {chapterNumber}:{crossVerse}</h3><button type="button" onClick={()=>crossDialog.current?.close()}>Close</button></div><p>{currentCrossReferences.length} related Scriptures · <a href="https://www.openbible.info/labs/cross-references/" target="_blank" rel="noreferrer">OpenBible.info (CC BY)</a></p>{currentCrossReferences.slice(0,crossLimit).map(ref=><div key={ref} style={{padding:"12px 0",borderTop:"1px solid #ddd"}}><button type="button" onClick={()=>void previewCross(ref)}>{crossLabel(ref)} · Preview KJV</button>{crossText[ref]&&<p>{crossText[ref]}</p>}<a style={{display:"block"}} href={"/bible?ref="+encodeURIComponent(crossLink(ref))} target="_blank" rel="noopener noreferrer">Open passage ↗</a></div>)}{currentCrossReferences.length>crossLimit&&<button type="button" onClick={()=>setCrossLimit(n=>n+10)}>Show more references</button>}</dialog>}
        {selectedBook&&passageReady&&<nav className="pass-reader-navigation" aria-label="Bottom chapter navigation"><button type="button" disabled={chapterNumber<=1&&books[0]?.id===bookId} onClick={previousReading}>← Previous</button><span>{selectedBook.title} {chapterNumber}</span><button type="button" disabled={nextDisabled} onClick={advance} className={finishedDay?"pass-reader-start-day":undefined}>{planNextLabel}</button></nav>}

        {selectedTranslation && (
          <div className="pass-reader-attribution">
            {((selectedTranslation.provider==="apibible" && apiPassage?.copyright) || selectedTranslation.attribution) && <p>{(selectedTranslation.provider==="apibible" && apiPassage?.copyright) || selectedTranslation.attribution}</p>}
            {selectedTranslation.provider === "apibible" && <p>Scripture provided by <a href="https://api.bible/" target="_blank" rel="noreferrer">API.Bible</a>.</p>}
            {selectedTranslation.provider === "ao" && selectedTranslation.licenseUrl && (
              <p>Translation source and licence: <a href={selectedTranslation.licenseUrl} target="_blank" rel="noreferrer">{selectedTranslation.title}</a>.</p>
            )}
            {selectedTranslation.provider === "youversion" && (
              <p>Scripture provided through YouVersion Platform. <a href="https://www.bible.com/" target="_blank" rel="noreferrer">Learn More</a>.</p>
            )}
          </div>
        )}
      </div>
      {apiCatalogueError&&<p className="pass-reader-source-note" role="status">{apiCatalogueError}</p>}
      {selectedTranslation?.provider==="apibible" && <p className="pass-reader-source-note">API.Bible uses anonymous device and session identifiers to report Scripture usage to publishers. PASS Daily does not send your account ID, name or email to the tracker. <a href="https://docs.api.bible/quick-start/licensing-and-access/" target="_blank" rel="noreferrer">About usage reporting</a>.</p>}
      <p className="pass-reader-source-note">PASS Daily brings Bible editions from approved sources into one reading space. Available translations depend on each edition’s usage permissions.</p>
    </div>
  );
}
