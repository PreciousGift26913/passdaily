export const dailyVerses = [
["Psalm 119:105","Thy word is a lamp unto my feet, and a light unto my path.","God’s Word gives direction for the next faithful step.","Lord, guide my decisions by your Word today."],
["Proverbs 3:5","Trust in the LORD with all thine heart; and lean not unto thine own understanding.","Trust is expressed in surrender, not merely in agreement.","Father, teach me to trust you above my own understanding."],
["Romans 12:2","And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.","Let Scripture challenge one assumption that shapes your choices today.","Lord, renew my mind and make my life pleasing to you."],
["Philippians 4:13","I can do all things through Christ which strengtheneth me.","In context, Paul found strength in Christ through both abundance and need.","Lord Jesus, strengthen me to remain faithful in every circumstance."],
["Psalm 46:10","Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.","Pause and remember that God is greater than the trouble around you.","Father, quiet my heart and help me rest in your sovereignty."],
["James 1:22","But be ye doers of the word, and not hearers only, deceiving your own selves.","Choose one concrete act of obedience to what you have learned.","Lord, make me a doer of your Word."],
["John 15:5","I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.","Fruitfulness begins with dependence on Christ.","Jesus, help me abide in you throughout this day."],
["Matthew 6:33","But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.","Put God’s kingdom ahead of anxious striving.","Father, align my priorities with your kingdom and righteousness."],
["Psalm 23:1","The LORD is my shepherd; I shall not want.","The shepherd imagery invites confidence in God’s care.","Lord, lead me and teach me to be content in your care."],
["1 Thessalonians 5:17","Pray without ceasing.","Cultivate an ongoing posture of fellowship with God.","Lord, keep my heart attentive to you in ordinary moments."],
["Ephesians 4:32","And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ's sake hath forgiven you.","Let the forgiveness received in Christ shape how you treat others.","Father, give me compassion and grace to forgive."],
["Hebrews 11:1","Now faith is the substance of things hoped for, the evidence of things not seen.","Faith trusts God’s promises beyond what circumstances reveal.","Lord, deepen my confidence in your faithfulness."],
["Romans 8:14","For as many as are led by the Spirit of God, they are the sons of God.","The Spirit leads believers toward a life of obedience and freedom from sin.","Holy Spirit, guide my choices in accordance with your Word."],
["Micah 6:8","He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?","Practise justice, mercy and humility in the relationships before you.","Lord, shape my character to reflect your heart."],
["2 Corinthians 5:17","Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.","Your identity in Christ is the foundation for new patterns of living.","Lord Jesus, help me live in the reality of new creation."],
["1 Peter 5:7","Casting all your care upon him; for he careth for you.","Bring your burdens to God instead of carrying them alone.","Father, I entrust my cares to you and receive your peace."],
["Psalm 51:10","Create in me a clean heart, O God; and renew a right spirit within me.","Honest repentance makes room for renewed fellowship with God.","God, cleanse my heart and renew a steadfast spirit within me."],
["Galatians 5:22","But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith,","Look for the Spirit’s fruit in your interactions, not simply in your words.","Holy Spirit, grow your fruit in my character."],
["Colossians 3:23","And whatsoever ye do, do it heartily, as to the Lord, and not unto men;","Offer the ordinary tasks of your day to God through faithful effort.","Lord, help me serve you sincerely in everything I do."],
["Joshua 1:9","Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.","Remember God’s presence as you face a difficult responsibility.","Father, give me courage to obey faithfully."],
["Psalm 34:8","O taste and see that the LORD is good: blessed is the man that trusteth in him.","Remember a concrete way you have experienced God’s goodness.","Lord, open my eyes to your goodness today."],
["Hebrews 4:16","Let us therefore come boldly unto the throne of grace, that we may obtain mercy, and find grace to help in time of need.","Christ’s priestly ministry invites believers to approach God in confidence.","Father, I come to you for mercy and grace."],
["Matthew 5:16","Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.","Let your actions point toward God rather than your own reputation.","Lord, may my life bring glory to you."],
["John 8:31","Then said Jesus to those Jews which believed on him, If ye continue in my word, then are ye my disciples indeed;","Discipleship is a continuing relationship of learning and obedience.","Jesus, help me remain rooted in your teaching."],
["1 Corinthians 15:58","Therefore, my beloved brethren, be ye stedfast, unmoveable, always abounding in the work of the Lord, forasmuch as ye know that your labour is not in vain in the Lord.","Keep serving faithfully, grounded in the hope of resurrection.","Lord, sustain my faithfulness in the work you have given me."],
["Isaiah 40:31","But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.","Waiting upon God teaches dependence rather than despair.","Father, renew my strength as I wait upon you."],
["1 John 4:19","We love him, because he first loved us.","Love begins with receiving and responding to God’s love.","Lord, let your love shape the way I love others."],
["Psalm 90:12","So teach us to number our days, that we may apply our hearts unto wisdom.","Spend your limited time on what truly matters before God.","Father, teach me to order my days with wisdom."],
["2 Timothy 1:7","For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.","Let courage, love and sound judgement guide your service.","Lord, help me serve with courage and a sound mind."],
["Lamentations 3:23","They are new every morning: great is thy faithfulness.","God’s faithfulness gives hope even in seasons of lament.","Father, thank you for your mercies and enduring faithfulness."],
["Jude 1:24","Now unto him that is able to keep you from falling, and to present you faultless before the presence of his glory with exceeding joy,","Depend upon God’s preserving grace as you pursue faithful living.","Lord, keep me close to you and steadfast in faith."]
] as const;

export type VerseEntry = {ref:string;verse:string;reflection:string;prayer:string;image:string;occasion?:string;promise?:string;greeting?:string;message:string;kind:"Encouragement"|"Promise"|"Charge"};
// Ordinary-day promises, with reflections that respect each passage's context.
const promiseVerses:VerseEntry[]=[
  {
    "ref": "Isaiah 41:10",
    "verse": "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.",
    "reflection": "God gave this assurance to his people in their fear. Remember his faithfulness, and depend on his presence and strength through the responsibilities of today.",
    "prayer": "Father, strengthen me to walk faithfully, trusting your presence even when I am afraid.",
    "image": "promise-presence",
    "promise": "God’s Presence",
    "message": "Do not let fear rule your heart. Trust the God who strengthens and upholds His people.",
    "kind": "Promise"
  },
  {
    "ref": "James 1:5",
    "verse": "If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.",
    "reflection": "When trials leave you uncertain, ask God for wisdom rather than rushing ahead. In faith, seek counsel that accords with his Word.",
    "prayer": "Father, give me wisdom to discern and do what is right in your sight.",
    "image": "promise-wisdom",
    "promise": "Wisdom",
    "message": "When you lack wisdom, ask God in faith. He gives generously.",
    "kind": "Promise"
  },
  {
    "ref": "John 14:27",
    "verse": "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.",
    "reflection": "Jesus offers a peace that does not depend on an absence of trouble. Let his words steady your heart when circumstances feel unsettled.",
    "prayer": "Lord Jesus, let your peace govern my thoughts and responses today.",
    "image": "promise-peace",
    "promise": "Peace",
    "message": "Let the peace of Christ steady your heart, even in uncertain circumstances.",
    "kind": "Promise"
  },
  {
    "ref": "1 John 5:14",
    "verse": "And this is the confidence that we have in him, that, if we ask any thing according to his will, he heareth us:",
    "reflection": "God invites us to pray confidently according to his will. Bring your concerns to him with trust, and remain open to his wisdom rather than insisting on your own timing.",
    "prayer": "Father, teach me to pray in agreement with your will and to trust that you hear me.",
    "image": "promise-prayer",
    "promise": "Confidence in Prayer",
    "message": "Pray with confidence. God hears requests made according to His will.",
    "kind": "Promise"
  },
  {
    "ref": "Philippians 4:19",
    "verse": "But my God shall supply all your need according to his riches in glory by Christ Jesus.",
    "reflection": "Paul's assurance follows the Philippians' generous partnership in the gospel. Trust God with your needs, practise generosity and learn contentment in Christ.",
    "prayer": "Father, help me trust your provision and steward faithfully what you give.",
    "image": "promise-provision",
    "promise": "Provision",
    "message": "Trust God with your needs and live generously, finding contentment in Christ.",
    "kind": "Promise"
  },
  {
    "ref": "Hebrews 10:23",
    "verse": "Let us hold fast the profession of our faith without wavering; (for he is faithful that promised;)",
    "reflection": "The reason to persevere is not the strength of our resolve, but the faithfulness of God. Hold firmly to the hope you confess in Christ.",
    "prayer": "Lord, strengthen my faith and help me persevere because you are faithful.",
    "image": "promise-faithfulness",
    "promise": "Faithfulness",
    "message": "Hold firmly to your hope. The One who promised is faithful.",
    "kind": "Promise"
  },
  {
    "ref": "Matthew 18:20",
    "verse": "For where two or three are gathered together in my name, there am I in the midst of them.",
    "reflection": "In the context of life together as disciples, Jesus assures his followers of his presence. Gather with others in his name, pursuing reconciliation, agreement and prayer.",
    "prayer": "Lord Jesus, unite us in your name and help us honour your presence in our fellowship.",
    "image": "promise-fellowship",
    "promise": "Fellowship with Christ",
    "message": "Gather in the name of Jesus, trusting His presence among His people.",
    "kind": "Promise"
  },
  {
    "ref": "Romans 15:13",
    "verse": "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.",
    "reflection": "Paul prays for believers to overflow with hope as they trust God. Hope is a gift of the Holy Spirit, not a denial of present difficulties.",
    "prayer": "God of hope, fill me with joy and peace as I believe your Word.",
    "image": "promise-hope",
    "promise": "Hope",
    "message": "Trust the God of hope to fill your heart with joy and peace through the Holy Spirit.",
    "kind": "Promise"
  },
  {
    "ref": "Psalm 46:1",
    "verse": "God is our refuge and strength, a very present help in trouble.",
    "reflection": "Trouble is not evidence that God has abandoned you. Turn to him as your refuge, asking for courage, wisdom and faithful support.",
    "prayer": "Lord, be my refuge and strengthen me to face today's challenges.",
    "image": "promise-refuge",
    "promise": "Refuge and Strength",
    "message": "When trouble comes, turn to God as your refuge and strength.",
    "kind": "Promise"
  },
  {
    "ref": "1 John 1:9",
    "verse": "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.",
    "reflection": "The promise of forgiveness calls us to honesty before God. Confess what is wrong, turn away from it and receive his cleansing with gratitude.",
    "prayer": "Father, forgive my sins and give me a heart that walks in the light.",
    "image": "promise-mercy",
    "promise": "Forgiveness",
    "message": "Come honestly before God. He is faithful to forgive and cleanse those who confess their sins.",
    "kind": "Promise"
  },
  {
    "ref": "Psalm 32:8",
    "verse": "I will instruct thee and teach thee in the way which thou shalt go: I will guide thee with mine eye.",
    "reflection": "Receive God's instruction with a willing heart. Seek his direction in Scripture and be ready to change course when obedience requires it.",
    "prayer": "Lord, teach me your ways and guide me in truth today.",
    "image": "promise-guidance",
    "promise": "Guidance",
    "message": "Seek God’s direction with a willing heart. Trust His instruction.",
    "kind": "Promise"
  },
  {
    "ref": "Matthew 11:28",
    "verse": "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
    "reflection": "Jesus invites the weary to come to him. Bring your burdens into his care and learn the way of his gentle and humble heart.",
    "prayer": "Lord Jesus, help me come to you honestly and find rest in your care.",
    "image": "promise-rest",
    "promise": "Rest",
    "message": "When you are weary, come to Jesus. He invites you to find rest in Him.",
    "kind": "Promise"
  }
];
const dailyMessages:readonly [VerseEntry["kind"],string][]=[
  [
    "Encouragement",
    "God’s Word lights the way. Take the next faithful step with confidence."
  ],
  [
    "Charge",
    "Trust God enough to surrender what you cannot understand."
  ],
  [
    "Charge",
    "Let God’s Word renew your mind and transform the way you live."
  ],
  [
    "Encouragement",
    "In every season, Christ gives you strength to remain faithful."
  ],
  [
    "Encouragement",
    "Be still. The God who reigns is greater than your troubles."
  ],
  [
    "Charge",
    "Do not stop at hearing the Word. Put it into practice today."
  ],
  [
    "Charge",
    "Stay rooted in Christ. Lasting fruit grows from dependence on Him."
  ],
  [
    "Charge",
    "Put God’s kingdom first, even when life demands your attention."
  ],
  [
    "Encouragement",
    "Rest in the care of your Shepherd. He knows what you need."
  ],
  [
    "Charge",
    "Keep your heart turned towards God throughout your day."
  ],
  [
    "Charge",
    "Extend the grace and forgiveness you have received in Christ."
  ],
  [
    "Encouragement",
    "Trust God beyond what you can see. Faith looks to His faithfulness."
  ],
  [
    "Charge",
    "Let the Holy Spirit lead your choices into obedience to God."
  ],
  [
    "Charge",
    "Act justly, love mercy and walk humbly with God today."
  ],
  [
    "Encouragement",
    "Your past does not define you. In Christ, you have a new identity."
  ],
  [
    "Encouragement",
    "You do not have to carry your burdens alone. God cares for you."
  ],
  [
    "Charge",
    "Come before God with an honest heart and seek His renewal."
  ],
  [
    "Charge",
    "Let the fruit of the Spirit be seen in the way you treat others."
  ],
  [
    "Charge",
    "Serve God wholeheartedly in even the smallest task today."
  ],
  [
    "Encouragement",
    "Face the responsibilities before you with courage, trusting God’s presence."
  ],
  [
    "Encouragement",
    "Take time to recognise God’s goodness in your life today."
  ],
  [
    "Promise",
    "Through Christ, you can approach God for mercy and grace in your time of need."
  ],
  [
    "Charge",
    "Let your life point people to God, not to yourself."
  ],
  [
    "Charge",
    "Remain rooted in the teaching of Jesus and live as His disciple."
  ],
  [
    "Encouragement",
    "Keep serving the Lord faithfully. Your labour in Him is not in vain."
  ],
  [
    "Promise",
    "Those who wait upon the Lord can find renewed strength in Him."
  ],
  [
    "Encouragement",
    "God loved you first. Let His love shape how you love others."
  ],
  [
    "Charge",
    "Use the time God has given you wisely. Invest it in what truly matters."
  ],
  [
    "Encouragement",
    "Let courage, love and a sound mind guide you, rather than fear."
  ],
  [
    "Encouragement",
    "God’s mercies meet you each morning. His faithfulness gives you hope."
  ],
  [
    "Encouragement",
    "Trust God’s preserving grace as you walk faithfully with Him."
  ]
];
const originalEntries:VerseEntry[]=dailyVerses.map(([ref,verse,reflection,prayer],i)=>({ref,verse,reflection,prayer,image:String(i+1).padStart(2,"0"),kind:dailyMessages[i][0],message:dailyMessages[i][1]}));
const ordinaryRotation:VerseEntry[]=[];
let originalIndex=0;
for(const [index,promise] of promiseVerses.entries()){
 ordinaryRotation.push(promise);
 const count=Math.floor((index+1)*originalEntries.length/promiseVerses.length)-Math.floor(index*originalEntries.length/promiseVerses.length);
 for(let n=0;n<count&&originalIndex<originalEntries.length;n++)ordinaryRotation.push(originalEntries[originalIndex++]);
}
ordinaryRotation.push(...originalEntries.slice(originalIndex));
// Preserve the previously displayed calendar, including social drafts already created today.
const promisesBegin=Date.parse("2026-12-27T00:00:00Z")/86400000;

const seasonal:Record<string,VerseEntry>={
 christmas:{kind:"Encouragement",message:"Rejoice in God’s greatest gift: Jesus Christ, the Prince of Peace.",ref:"Isaiah 9:6",verse:"For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.",reflection:"Christmas invites us to rejoice in the gift of Jesus Christ. In the humility of his coming, we see God's gracious love; in the titles of the promised Son, we see the hope, wisdom and peace of his reign.",prayer:"Father, thank you for the gift of your Son. May the peace of Christ fill our hearts and homes, and may we share his love with others today.",image:"christmas",occasion:"Christmas Day"},
 goodFriday:{kind:"Encouragement",message:"Remember the cost of your redemption. Respond to Christ’s sacrifice with gratitude and faith.",ref:"Isaiah 53:5",verse:"But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.",reflection:"At the cross, Jesus bears the weight of our sin. Reflect on his costly love and respond with gratitude, repentance and faith.",prayer:"Lord Jesus, thank you for your sacrifice. Teach me to live in the grace and mercy you have shown.",image:"good-friday",occasion:"Good Friday"},
 easter:{kind:"Encouragement",message:"Christ is risen! Let the hope of His resurrection renew your courage today.",ref:"Matthew 28:6",verse:"He is not here: for he is risen, as he said. Come, see the place where the Lord lay.",reflection:"The resurrection of Jesus is the foundation of Christian hope. Death does not have the final word; Christ is risen.",prayer:"Risen Lord, awaken in me a living hope and the courage to follow you faithfully.",image:"easter",occasion:"Resurrection Sunday"},
 newYear:{kind:"Encouragement",message:"Step into the new year with renewed hope. Entrust your plans to God and walk faithfully with Him.",ref:"Isaiah 43:19",verse:"Behold, I will do a new thing; now it shall spring forth; shall ye not know it? I will even make a way in the wilderness, and rivers in the desert.",reflection:"As a new year begins, remember God's faithfulness and renewed hope. Entrust your plans to him and take the next faithful step.",prayer:"Father, guide this new year. Help me keep your Word, seek your wisdom and serve you with faithfulness.",image:"new-year",occasion:"New Year's Day"},
 pentecost:{kind:"Encouragement",message:"Depend on the Holy Spirit for courage to bear witness to Jesus Christ.",ref:"Acts 2:4",verse:"And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.",reflection:"Pentecost reminds us of the gift of the Holy Spirit and the power he gives for witness. Seek to live and serve in dependence upon him.",prayer:"Holy Spirit, fill us with love, courage and wisdom to bear witness to Jesus.",image:"pentecost",occasion:"Pentecost Sunday"},
};
const iso=(d:Date)=>d.toISOString().slice(0,10);
function easterSunday(year:number){
 // Gregorian computus: Western Christian calendar.
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;
 return new Date(Date.UTC(year,month-1,day));
}
export function verseForDate(date:string):VerseEntry{
 const day=Math.floor(Date.parse(date+"T00:00:00Z")/86400000);
 const i=Number.isFinite(day)?((day%dailyVerses.length)+dailyVerses.length)%dailyVerses.length:0;
 if(date.slice(5)==="12-25")return seasonal.christmas;
 if(date==="2027-01-01")return {...seasonal.newYear,image:"new-year-2027",greeting:"Happy New Year 2027"};
 if(date.slice(5)==="01-01")return seasonal.newYear;
 const year=Number(date.slice(0,4));
 if(Number.isInteger(year)&&year>=1900&&year<=2200){
  const easter=easterSunday(year),friday=new Date(easter.getTime()-2*86400000),pentecost=new Date(easter.getTime()+49*86400000);
  if(date===iso(friday))return seasonal.goodFriday;
  if(date===iso(easter))return seasonal.easter;
  if(date===iso(pentecost))return seasonal.pentecost;
 }
 if(Number.isFinite(day)&&day>=promisesBegin)return ordinaryRotation[(day-promisesBegin)%ordinaryRotation.length];
 return originalEntries[i];
}

export function encouragementText(e:VerseEntry){return e.message+"\n\n"+e.verse+"\n— "+e.ref+" (KJV)";}
