import { DISCIPLESHIP_ENABLED } from "../lib/feature-flags";
import type {MetadataRoute} from "next";
export default function manifest():MetadataRoute.Manifest{
 return {id:"/",name:"PASS Daily — Plant a Spiritual Seed Daily",short_name:"PASS Daily",description:DISCIPLESHIP_ENABLED?"Bible reading, prayer, discipleship and Christian fellowship.":"Bible reading, prayer and Christian fellowship.",start_url:"/",scope:"/",display:"standalone",background_color:"#f6f9f3",theme_color:"#264d33",lang:"en",icons:[{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},{src:"/icons/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"}],shortcuts:[{name:"My Growth",url:"/account"},{name:"Bible Reader",url:"/bible"},{name:"Daily Verse",url:"/daily-verse"}]};
}
