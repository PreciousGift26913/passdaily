import {notFound} from "next/navigation";
import {privateMetadata} from "../seo";
import CommunityClient from "./community-client";
export const dynamic="force-dynamic";
export const metadata=privateMetadata("Community | PASS Daily");
export default function CommunityPage(){
 if(process.env.COMMUNITY_ENABLED!=="true"||process.env.VERCEL_ENV!=="production")notFound();
 return <CommunityClient/>;
}
