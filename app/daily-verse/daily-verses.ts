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

export type VerseEntry = {ref:string;verse:string;reflection:string;prayer:string;image:string;occasion?:string};
const seasonal:Record<string,VerseEntry>={
 christmas:{ref:"Isaiah 9:6",verse:"For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.",reflection:"Christmas invites us to rejoice in the gift of Jesus Christ. In the humility of his coming, we see God's gracious love; in the titles of the promised Son, we see the hope, wisdom and peace of his reign.",prayer:"Father, thank you for the gift of your Son. May the peace of Christ fill our hearts and homes, and may we share his love with others today.",image:"christmas",occasion:"Christmas Day"},
 goodFriday:{ref:"Isaiah 53:5",verse:"But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.",reflection:"At the cross, Jesus bears the weight of our sin. Reflect on his costly love and respond with gratitude, repentance and faith.",prayer:"Lord Jesus, thank you for your sacrifice. Teach me to live in the grace and mercy you have shown.",image:"good-friday",occasion:"Good Friday"},
 easter:{ref:"Matthew 28:6",verse:"He is not here: for he is risen, as he said. Come, see the place where the Lord lay.",reflection:"The resurrection of Jesus is the foundation of Christian hope. Death does not have the final word; Christ is risen.",prayer:"Risen Lord, awaken in me a living hope and the courage to follow you faithfully.",image:"easter",occasion:"Resurrection Sunday"},
 newYear:{ref:"Isaiah 43:19",verse:"Behold, I will do a new thing; now it shall spring forth; shall ye not know it? I will even make a way in the wilderness, and rivers in the desert.",reflection:"As a new year begins, remember God's faithfulness and renewed hope. Entrust your plans to him and take the next faithful step.",prayer:"Father, guide this new year. Help me keep your Word, seek your wisdom and serve you with faithfulness.",image:"new-year",occasion:"New Year's Day"},
 pentecost:{ref:"Acts 2:4",verse:"And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.",reflection:"Pentecost reminds us of the gift of the Holy Spirit and the power he gives for witness. Seek to live and serve in dependence upon him.",prayer:"Holy Spirit, fill us with love, courage and wisdom to bear witness to Jesus.",image:"pentecost",occasion:"Pentecost Sunday"},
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
 if(date.slice(5)==="01-01")return seasonal.newYear;
 const year=Number(date.slice(0,4));
 if(Number.isInteger(year)&&year>=1900&&year<=2200){
  const easter=easterSunday(year),friday=new Date(easter.getTime()-2*86400000),pentecost=new Date(easter.getTime()+49*86400000);
  if(date===iso(friday))return seasonal.goodFriday;
  if(date===iso(easter))return seasonal.easter;
  if(date===iso(pentecost))return seasonal.pentecost;
 }
 const [ref,verse,reflection,prayer]=dailyVerses[i];return {ref,verse,reflection,prayer,image:String(i+1).padStart(2,"0")};
}
