import { planDays as chronologicalOT, weekThemes as chronologicalOTThemes, type PlanDay } from "./old-testament-plan";

export type JourneyPlan = {
  id: string;
  title: string;
  description: string;
  kind: "reading" | "prayer";
  order: "Chronological" | "Canonical" | "Sequential";
  daysPerWeek: 6 | 7;
  days: PlanDay[];
  weekThemes: Record<number,string>;
};

type Book = [string, number];
const OT: Book[] = [
  ["Genesis",50],["Exodus",40],["Leviticus",27],["Numbers",36],["Deuteronomy",34],["Joshua",24],["Judges",21],["Ruth",4],["1 Samuel",31],["2 Samuel",24],["1 Kings",22],["2 Kings",25],["1 Chronicles",29],["2 Chronicles",36],["Ezra",10],["Nehemiah",13],["Esther",10],["Job",42],["Psalms",150],["Proverbs",31],["Ecclesiastes",12],["Song of Solomon",8],["Isaiah",66],["Jeremiah",52],["Lamentations",5],["Ezekiel",48],["Daniel",12],["Hosea",14],["Joel",3],["Amos",9],["Obadiah",1],["Jonah",4],["Micah",7],["Nahum",3],["Habakkuk",3],["Zephaniah",3],["Haggai",2],["Zechariah",14],["Malachi",4]
];
const NT: Book[] = [
  ["Matthew",28],["Mark",16],["Luke",24],["John",21],["Acts",28],["Romans",16],["1 Corinthians",16],["2 Corinthians",13],["Galatians",6],["Ephesians",6],["Philippians",4],["Colossians",4],["1 Thessalonians",5],["2 Thessalonians",3],["1 Timothy",6],["2 Timothy",4],["Titus",3],["Philemon",1],["Hebrews",13],["James",5],["1 Peter",5],["2 Peter",3],["1 John",5],["2 John",1],["3 John",1],["Jude",1],["Revelation",22]
];
type Chapter = { book:string; chapter:number };
function chapters(books: Book[]): Chapter[] {
  return books.flatMap(([book,count])=>Array.from({length:count},(_,i)=>({book,chapter:i+1})));
}
function formatReading(items:Chapter[]):string {
  const ranges:{book:string;first:number;last:number}[]=[];
  for(const item of items){
    const last=ranges[ranges.length-1];
    if(last&&last.book===item.book&&last.last+1===item.chapter)last.last=item.chapter;
    else ranges.push({book:item.book,first:item.chapter,last:item.chapter});
  }
  return ranges.map(r=>r.book+" "+r.first+(r.first===r.last?"":"–"+r.last)).join("; ");
}
const proverbsFocus=[
  "The fear of the Lord and the value of wisdom","Trusting God and guarding the heart","Fidelity and resisting temptation","Wisdom's invitation and the danger of folly","The fruit of righteous choices and honest words","Integrity in speech and daily work","Wise decisions and a teachable heart","Gentle answers and committing plans to God","Friendship, humility and the power of words","Patience, discipline and honest conduct","Justice, generosity and a good name","Resisting envy and pursuing wisdom","Self-control and humility in relationships","Faithfulness and responsible stewardship","Righteous leadership and dependence on God","Strength, generosity and wisdom in daily life"
];
const psalmFocus=[
  "Trust, worship and God's protection","Justice, refuge and dependence","Integrity, guidance and security","God's glory, rescue and strength","The suffering servant, the Shepherd and the King","Deliverance, confession and joy","Hope, praise and waiting on God","Seeking God in suffering and discouragement","God's faithfulness, refuge and kingship","Worship, repentance and renewal","Honest lament and trust in adversity","Help, rescue and steadfast hope","Longing for God and thanksgiving","Praise for God's saving works","Justice, God’s presence and remembrance","Restoration, confession and renewed faith","Protection, worship and peace","God's character, covenant and faithfulness","Refuge, praise and the rule of God","Worship, gratitude and holiness","Mercy, creation and remembrance","God's faithfulness and steadfast love","Thanksgiving, deliverance and praise","Praise, gratitude and delight in God's Word","Peace, help and reliance on the Lord","Hope, household blessing and patient trust","Unity, worship and remembrance","Thanksgiving, rescue and a faithful heart","Protection, deliverance and God's goodness","Praise God with gratitude and everything that has breath"
];

// Format authored topic headings without altering references, introductions or user content.
function topicTitle(value:string):string {
  return value.split(" ").map((word,index,words)=>index>0&&index<words.length-1&&/^(a|an|and|as|at|by|for|in|of|on|or|the|to|with)$/i.test(word)?word.toLowerCase():word.replace(/^[a-z]/i,c=>c.toUpperCase())).join(" ").replace("Self-control","Self-Control");
}
function focusInSentence(value:string|undefined):string {
  return (value||"").replace(/^(?!God\b)[A-Z]/,c=>c.toLowerCase());
}

function makeDays(items:Chapter[], perDay:number, daysPerWeek:number, kind:JourneyPlan["kind"]):PlanDay[]{
  const result:PlanDay[]=[];
  for(let offset=0;offset<items.length;offset+=perDay){
    const chunk=items.slice(offset,offset+perDay);
    const day=result.length+1;
    const reading=formatReading(chunk);
    const isProverbs=items.length===31&&chunk[0].book==="Proverbs";
    const focus=kind==="prayer"?psalmFocus[day-1]:isProverbs?proverbsFocus[day-1]:undefined;
    const introduction=kind==="prayer"?
      "As you pray these Psalms, make room for "+focusInSentence(focus)+". Respond to God with the praise, petitions and trust you discover in the passages.":
      isProverbs?
      "Pay attention to "+focusInSentence(focus)+". Look for one principle to put into practice today as you read.":
      "Read the assigned passages in their context and notice what they reveal about God, His people and the life of faith. Consider one truth to carry into your day.";
    result.push({day,week:Math.floor((day-1)/daysPerWeek)+1,reading,introduction,...(focus?{title:topicTitle(focus)}:{})});
  }
  return result;
}
function makePlan(meta:Omit<JourneyPlan,"days"|"weekThemes">, items:Chapter[], perDay:number):JourneyPlan {
  const days=makeDays(items,perDay,meta.daysPerWeek,meta.kind);
  const weekThemes:Record<number,string>={};
  for(const d of days)if(!weekThemes[d.week]){const start=(d.day-1)*perDay;const end=Math.min(items.length,start+meta.daysPerWeek*perDay)-1;const first=items[start].book,last=items[end].book;weekThemes[d.week]=meta.kind==="prayer"?"Praying the Psalms":first===last?first:first+" – "+last;}
  return {...meta,days,weekThemes};
}

// Chapter-level chronology: parallel Gospel accounts are grouped around events,
// and letters are placed near the periods of the early church traditionally associated with them.
// Exact dates of several letters and the order of some Gospel events are debated.
type Span = [string,number,number?];
function expandSpans(spans:Span[]):Chapter[]{
  return spans.flatMap(([book,first,last])=>Array.from({length:(last??first)-first+1},(_,i)=>({book,chapter:first+i})));
}
const ntChronological:Span[]=[
  ["Luke",1,2],["Matthew",1,2],["John",1],["Matthew",3],["Mark",1],["Luke",3],["John",2],["Matthew",4],
  ["Luke",4],["John",3,4],["Matthew",5,7],["Mark",2,3],["Luke",5,6],["Matthew",8,9],["Mark",4,5],["Luke",7,8],
  ["Matthew",10,13],["Mark",6],["Luke",9],["John",5,6],["Matthew",14,17],["Mark",7,9],
  ["John",7,10],["Luke",10,18],["Matthew",18,20],["Mark",10],["John",11],
  ["Luke",19],["Matthew",21,25],["Mark",11,13],["Luke",20,21],["John",12],
  ["Matthew",26],["Mark",14],["Luke",22],["John",13,17],["Matthew",27],["Mark",15],["Luke",23],["John",18,19],
  ["Matthew",28],["Mark",16],["Luke",24],["John",20,21],
  ["Acts",1,12],["James",1,5],["Acts",13,14],["Galatians",1,6],["Acts",15,18],
  ["1 Thessalonians",1,5],["2 Thessalonians",1,3],["Acts",19],["1 Corinthians",1,16],["2 Corinthians",1,13],
  ["Acts",20],["Romans",1,16],["Acts",21,28],
  ["Ephesians",1,6],["Philippians",1,4],["Colossians",1,4],["Philemon",1],
  ["1 Timothy",1,6],["Titus",1,3],["1 Peter",1,5],["Hebrews",1,13],["2 Timothy",1,4],["2 Peter",1,3],
  ["Jude",1],["1 John",1,5],["2 John",1],["3 John",1],["Revelation",1,22]
];

// Spread all 1,189 canonical chapters over exactly 365 consecutive reading days.
function makeOneYearPlan():JourneyPlan {
  const items=chapters([...OT,...NT]),total=365;
  const days:PlanDay[]=[],weekThemes:Record<number,string>={};
  for(let i=0;i<total;i++){
    const start=Math.floor(i*items.length/total),end=Math.floor((i+1)*items.length/total);
    const chunk=items.slice(start,end),week=Math.floor(i/7)+1;
    const first=chunk[0].book;
    days.push({day:i+1,week,reading:formatReading(chunk),introduction:"Read today's passages in context, noting what they reveal about God and His unfolding purposes. Reflect on one truth to carry into your day."});
    const lastWeekItem=items[Math.floor(Math.min(total,(week)*7)*items.length/total)-1].book;
    if(!weekThemes[week])weekThemes[week]=first===lastWeekItem?first:first+" – "+lastWeekItem;
  }
  return {id:"bible-in-one-year",title:"The Bible in One Year",description:"Read the entire Bible from Genesis to Revelation in 365 days, with three or four chapters each day. Build a steady daily rhythm of Scripture, reflection and prayer.",kind:"reading",order:"Canonical",daysPerWeek:7,days,weekThemes};
}

export const journeyPlans:JourneyPlan[]=[
  makeOneYearPlan(),
  {id:"old-testament",title:"Old Testament Chronological Journey",description:"Follow the story of the Old Testament in chronological order, with daily reading, reflection and weekly catch-up time.",kind:"reading",order:"Chronological",daysPerWeek:6,days:chronologicalOT,weekThemes:chronologicalOTThemes},
  makePlan({id:"old-testament-canonical",title:"Old Testament Canonical Journey",description:"Read from Genesis to Malachi in Bible book order, five chapters per reading day.",kind:"reading",order:"Canonical",daysPerWeek:6},chapters(OT),5),
  makePlan({id:"new-testament-chronological",title:"New Testament Chronological Journey",description:"Follow the life of Jesus through parallel Gospel accounts, then the early church and its letters. Chapter-level chronology is approximate where dates or event order are debated.",kind:"reading",order:"Chronological",daysPerWeek:6},expandSpans(ntChronological),5),
  makePlan({id:"new-testament-canonical",title:"New Testament Canonical Journey",description:"Read from Matthew to Revelation in Bible book order, five chapters per reading day.",kind:"reading",order:"Canonical",daysPerWeek:6},chapters(NT),5),
  makePlan({id:"proverbs",title:"Proverbs: Wisdom for Life",description:"Our recommended starting journey for new participants: two chapters a day through Proverbs, with one chapter on the final day.",kind:"reading",order:"Sequential",daysPerWeek:7},chapters([["Proverbs",31]]),2),
  makePlan({id:"psalms-prayer",title:"Praying the Psalms",description:"Pray through all 150 Psalms in numerical order, five Psalms each day, with 30 prayer days across five weeks, including a weekly catch-up day.",kind:"prayer",order:"Sequential",daysPerWeek:6},chapters([["Psalms",150]]),5),
];
export function getPlan(id:unknown):JourneyPlan|undefined { return journeyPlans.find(p=>p.id===id); }
export function planWeeks(plan:JourneyPlan):number { return plan.days[plan.days.length-1].week; }
export function rhythmLabel(plan:JourneyPlan):string { return plan.daysPerWeek===6?"6 reading days + 1 catch-up day per week":"Daily · no scheduled catch-up days"; }
