// Canonical USFM book IDs used by the existing Bible reader.
const books: Record<string,string> = {"Genesis":"GEN","Exodus":"EXO","Leviticus":"LEV","Numbers":"NUM","Deuteronomy":"DEU","Joshua":"JOS","Judges":"JDG","Ruth":"RUT","1 Samuel":"1SA","2 Samuel":"2SA","1 Kings":"1KI","2 Kings":"2KI","1 Chronicles":"1CH","2 Chronicles":"2CH","Ezra":"EZR","Nehemiah":"NEH","Esther":"EST","Job":"JOB","Psalm":"PSA","Psalms":"PSA","Proverbs":"PRO","Ecclesiastes":"ECC","Song of Solomon":"SNG","Song of Songs":"SNG","Isaiah":"ISA","Jeremiah":"JER","Lamentations":"LAM","Ezekiel":"EZK","Daniel":"DAN","Hosea":"HOS","Joel":"JOL","Amos":"AMO","Obadiah":"OBA","Jonah":"JON","Micah":"MIC","Nahum":"NAM","Habakkuk":"HAB","Zephaniah":"ZEP","Haggai":"HAG","Zechariah":"ZEC","Malachi":"MAL","Matthew":"MAT","Mark":"MRK","Luke":"LUK","John":"JHN","Acts":"ACT","Romans":"ROM","1 Corinthians":"1CO","2 Corinthians":"2CO","Galatians":"GAL","Ephesians":"EPH","Philippians":"PHP","Colossians":"COL","1 Thessalonians":"1TH","2 Thessalonians":"2TH","1 Timothy":"1TI","2 Timothy":"2TI","Titus":"TIT","Philemon":"PHM","Hebrews":"HEB","James":"JAS","1 Peter":"1PE","2 Peter":"2PE","1 John":"1JN","2 John":"2JN","3 John":"3JN","Jude":"JUD","Revelation":"REV"};
const names=Object.keys(books).sort((a,b)=>b.length-a.length).join("|");
const oneChapter=new Set(["OBA","PHM","2JN","3JN","JUD"]);
export type ChapterSpan={book:string;name:string;chapter:number;first?:number;last?:number};
// Match complete written references in normal teaching prose, not ordinary book-name mentions.
export function splitReferences(text:string):{text:string;reference:boolean}[]{
  const re=new RegExp("\\b(?:"+names+")\\s+\\d+(?::\\d+)?(?:\\s*[-–—]\\s*\\d+(?::\\d+)?)?(?:,\\s*\\d+(?:\\s*[-–—]\\s*\\d+)?)?", "g");
  const parts:{text:string;reference:boolean}[]=[];let end=0;
  for(const match of text.matchAll(re)){const start=match.index??0;if(start>end)parts.push({text:text.slice(end,start),reference:false});parts.push({text:match[0],reference:!!parsePassage(match[0])});end=start+match[0].length;}
  if(end<text.length)parts.push({text:text.slice(end),reference:false});return parts;
}
export function parsePassage(reference:string):ChapterSpan[]|null{
  const result:ChapterSpan[]=[];let name="",book="",chapter=0;
  for(const group of reference.trim().replace(/[–—]/g,"-").split(/\s*(?:;|\band\b)\s*/)){
    const named=group.match(new RegExp("^("+names+")\\s+(.+)$"));
    const body=named?named[2]:group;if(named){name=named[1];book=books[name];chapter=0;}if(!book)return null;
    const pieces=body.split(/,\s*/);
    for(let i=0;i<pieces.length;i++){
      const m=pieces[i].trim().match(/^(\d+)(?::(\d+))?(?:\s*-\s*(\d+)(?::(\d+))?)?$/);
      if(!m)return null;
      const n=Number(m[1]),v=m[2]?Number(m[2]):undefined,to=m[3]?Number(m[3]):undefined,toVerse=m[4]?Number(m[4]):undefined;
      let startChapter=n,endChapter=n,first=v,last=v;
      if(v!==undefined){if(to!==undefined){if(toVerse!==undefined){endChapter=to;last=toVerse;}else last=to;}}
      else if((oneChapter.has(book)&&(n>1||to!==undefined))||(i>0&&chapter>0)){startChapter=oneChapter.has(book)?1:chapter;endChapter=startChapter;first=n;last=to??n;}
      else if(to!==undefined){endChapter=to;last=undefined;}
      if(startChapter<1||endChapter<startChapter||endChapter>150||endChapter-startChapter>10||first===0||last===0||(first!==undefined&&last!==undefined&&startChapter===endChapter&&last<first))return null;
      for(let c=startChapter;c<=endChapter;c++) result.push({book,name,chapter:c,first:c===startChapter?first:undefined,last:c===endChapter?last:undefined});
      chapter=endChapter;
      if(result.length>16)return null;
    }
  }
  return result.length?result:null;
}
