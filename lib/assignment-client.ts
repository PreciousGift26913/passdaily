"use client";
import {getFirebaseAuth} from "./firebase/client";
export async function saveAssignment(input:{groupId:string;kind:"team"|"role";uid:string;unitId:string;unitType?:"teams"|"batches"|"platoons"}){
 const user=getFirebaseAuth().currentUser;
 if(!user?.emailVerified)throw Error("Sign in again.");
 const response=await fetch("/api/members/assignments",{method:"POST",headers:{Authorization:"Bearer "+await user.getIdToken(),"Content-Type":"application/json"},body:JSON.stringify(input)});
 const data=await response.json().catch(()=>null);
 if(!response.ok||typeof data?.message!=="string")throw Error("Assignment could not be saved.");
 return data.message as string;
}
