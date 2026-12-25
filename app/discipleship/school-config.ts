export const FOUNDATIONS_PREFIX = "passdaily:discipleship:formation:v2:";
export const KNOWING_GOD_PREFIX = "passdaily:discipleship:knowing-god:v1:";
export const CHRIST_PREFIX = "passdaily:discipleship:christ:v1:";
export const HOLY_SPIRIT_PREFIX = "passdaily:discipleship:holy-spirit:v1:";
export const DOCTRINES_PREFIX = "passdaily:discipleship:doctrines:v1:";
export const SPIRITUAL_FORMATION_PREFIX = "passdaily:discipleship:spiritual-formation:v1:";
export const SPIRITUAL_LIFE_PREFIX = "passdaily:discipleship:spiritual-life:v1:";
export const ETERNITY_PREFIX="passdaily:discipleship:eternity:v1:";
export const MATURITY_PREFIX="passdaily:discipleship:maturity:v1:";
export const DISCIPLES_PREFIX="passdaily:discipleship:disciples:v1:";
export const SCHOOL_PROGRESS_EVENT = "passdaily:discipleship-progress";
export const schoolLevels: {id:string;title:string;goal:string;topics:string;sessions:number|null;href:string|null}[] = [
  {
    "id": "foundations",
    "title": "Foundations of Faith",
    "goal": "Established in Christ.",
    "topics": "Salvation, repentance, grace, forgiveness, new birth, assurance, Scripture, prayer and Christian living.",
    "sessions": 24,
    "href": "/discipleship#foundation-course"
  },
  {
    "id": "knowing-god",
    "title": "Knowing God",
    "goal": "Reverence, trust and Christlike character.",
    "topics": "The existence and revelation of God, names, divine attributes, sovereignty, holiness, justice, mercy, love, Trinity, fatherhood and fear of the Lord.",
    "sessions": 12,
    "href": "/discipleship/knowing-god"
  },
  {
    "id": "christ",
    "title": "The Person and Work of Christ",
    "goal": "Knowing the Saviour and Lord.",
    "topics": "Divinity and humanity, incarnation, redemption, atonement, resurrection, ascension, intercession and lordship.",
    "sessions": 15,
    "href": "/discipleship/christ"
  },
  {
    "id": "holy-spirit",
    "title": "The Holy Spirit",
    "goal": "Life and power through the Spirit.",
    "topics": "Personhood, indwelling, baptism with the Holy Spirit, gifts, fruit, discernment and walking by the Spirit.",
    "sessions": 18,
    "href": "/discipleship/holy-spirit"
  },
  {
    "id": "doctrines",
    "title": "Foundational Christian Doctrines",
    "goal": "Established in the foundations of Hebrews 6.",
    "topics": "Repentance from dead works, faith toward God, baptism, laying on of hands, resurrection, eternal judgement and communion.",
    "sessions": 21,
    "href": "/discipleship/foundational-doctrines"
  },
  {
    "id": "formation",
    "title": "Spiritual Formation",
    "goal": "Character formed through obedience.",
    "topics": "Renewed mind, mortification, self-surrender, sanctification, consecration, humility, mercy, forgiveness, wisdom, self-control and enduring character.",
    "sessions": 24,
    "href": "/discipleship/spiritual-formation"
  },
  {
    "id": "spiritual-life",
    "title": "The Believer’s Spiritual Life",
    "goal": "Daily fellowship and faithful stewardship.",
    "topics": "Personal and corporate prayer, intercession, biblical fasting, praise and worship, thanksgiving, spiritual warfare, authority in Christ, discernment and stewardship.",
    "sessions": 21,
    "href": "/discipleship/spiritual-life"
  },
  {
    "id": "eternity",
    "title": "Eternity and End Times",
    "goal": "Living faithfully in eternal hope.",
    "topics": "Death, resurrection, Christ’s return, judgement, heaven, hell, eternal life and new creation; differing views of chronology.",
    "sessions": 6,
    "href": "/discipleship/eternity"
  },
  {
    "id": "maturity",
    "title": "Christian Maturity",
    "goal": "Responsibility and service.",
    "topics": "Trials, perseverance, relationships, leadership, accountability, service, and responsible Christian living.",
    "sessions": 6,
    "href": "/discipleship/maturity"
  },
  {
    "id": "disciples",
    "title": "Making Disciples",
    "goal": "Multiplication through faithful teaching.",
    "topics": "Evangelism, teaching Scripture, mentoring, spiritual leadership and multiplication.",
    "sessions": 6,
    "href": "/discipleship/disciples"
  }
];
export function localCompletion(prefix:string, id:string, total:number):number {
  try {const n=JSON.parse(localStorage.getItem(prefix+id)||"null")?.completed;return Number.isInteger(n)&&n>=0&&n<=total?n:0;}catch{return 0;}
}
