"use client";
import Link from "next/link";
import { useEffect,useState,type ReactNode } from "react";
export default function AuthSwitch({mode,children}:{mode:"sign-in"|"sign-up";children:ReactNode}){
 const [next,setNext]=useState("");
 useEffect(()=>{const p=new URLSearchParams(window.location.search).get("next");if(p?.startsWith("/")&&!p.startsWith("//")&&!p.includes("\\"))setNext(p)},[]);
 return <Link href={"/account/"+mode+(next?"?next="+encodeURIComponent(next):"")}>{children}</Link>;
}