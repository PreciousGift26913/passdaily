import {lessons as foundationLessons, modules as foundationModules, type FormationLesson, type FormationModule} from "./formation";
import {knowingGodLessons,knowingGodModules} from "./knowing-god-data";
import {christLessons,christModules} from "./christ-data";
import {holySpiritLessons,holySpiritModules} from "./holy-spirit-data";
import {FOUNDATIONS_PREFIX,KNOWING_GOD_PREFIX,CHRIST_PREFIX,HOLY_SPIRIT_PREFIX} from "./school-config";

export type CourseId = "foundations" | "knowing-god" | "christ" | "holy-spirit";
export type PublishedCourse = {id:CourseId;title:string;libraryLabel:string;description:string;prefix:string;href:string;anchor:string;topicPrefix:string;lessons:FormationLesson[];modules:FormationModule[]};
export const publishedCourses:PublishedCourse[]=[
 {id:"foundations",title:"Foundations of Following Jesus",libraryLabel:"Foundations of Faith",description:"Learn the truth, practise it in daily life and keep growing into Christlike character. Eight modules guide you through Scripture, prayer, spiritual formation and making disciples.",prefix:FOUNDATIONS_PREFIX,href:"/discipleship#foundation-course",anchor:"foundation-course",topicPrefix:"foundation",lessons:foundationLessons,modules:foundationModules},
 {id:"knowing-god",title:"Knowing God",libraryLabel:"Knowing God",description:"Study the doctrine of God in depth: his revelation, eternal nature, attributes, character, Trinity, fatherhood and the fear of the Lord. Allow what you learn to shape worship and obedience.",prefix:KNOWING_GOD_PREFIX,href:"/discipleship/knowing-god",anchor:"knowing-god-course",topicPrefix:"knowing-god",lessons:knowingGodLessons,modules:knowingGodModules},
 {id:"christ",title:"The Person and Work of Christ",libraryLabel:"The Person and Work of Christ",description:"Study Christ's divine identity and humanity, incarnation, obedience, cross and atonement, resurrection, ascension, priestly ministry and lordship. Let the truth of who Jesus is reshape your faith and daily life.",prefix:CHRIST_PREFIX,href:"/discipleship/christ",anchor:"christ-course",topicPrefix:"christ",lessons:christLessons,modules:christModules},
 {id:"holy-spirit",title:"The Doctrine of the Holy Spirit",libraryLabel:"The Holy Spirit",description:"Study the person and work of the Holy Spirit, Pentecost, new birth, baptism and filling, spiritual gifts, sanctification, prayer, discernment and faithful witness. Build a life of dependence, love and obedience.",prefix:HOLY_SPIRIT_PREFIX,href:"/discipleship/holy-spirit",anchor:"holy-spirit-course",topicPrefix:"holy-spirit",lessons:holySpiritLessons,modules:holySpiritModules}
];
