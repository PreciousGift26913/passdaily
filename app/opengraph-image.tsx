import { ImageResponse } from "next/og";
export const alt = "PASS Daily — Plant a Spiritual Seed Daily";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div style={{background:"#244936",color:"#f8f8f2",width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"center",padding:"72px",border:"24px solid #eaf1e9"}}>
      <div style={{fontSize:36,color:"#dfebdc",display:"flex"}}>PASS Daily</div>
      <div style={{fontSize:68,fontWeight:700,display:"flex",maxWidth:1000,marginTop:30}}>Rooted in the Word. Growing Every Day.</div>
      <div style={{fontSize:30,marginTop:32,display:"flex",color:"#dfebdc"}}>Bible Reading • Prayer • Discipleship</div>
      <div style={{fontSize:23,marginTop:50,display:"flex"}}>passdaily.org</div>
    </div>, size);
}
