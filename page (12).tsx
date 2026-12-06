"use client";
import { useEffect,useState } from "react";
import { collection,getDocs,query,where } from "firebase/firestore";
import { db } from "@/lib/firebase";
export default function Leaderboard(){const [rows,setRows]=useState<Array<{name:string;examTitle:string;total:number}>>([]);
 useEffect(()=>{getDocs(query(collection(db,"submissions"),where("released","==",true),where("showInLeaderboard","==",true))).then(s=>setRows(s.docs.map(d=>({name:d.data().student?.name||"طالب",examTitle:d.data().examTitle||"",total:Number(d.data().total||0)})).sort((a,b)=>b.total-a.total))).catch(()=>{});},[]);
 return <main className="container section"><a href="/">← الرئيسية</a><h1>أوائل الطلبة 🏆</h1><div className="card tablewrap"><table><thead><tr><th>الترتيب</th><th>اسم الطالب</th><th>الامتحان</th><th>الدرجة</th></tr></thead><tbody>{rows.length?rows.map((r,i)=><tr key={i}><td>{i+1}</td><td>{r.name}</td><td>{r.examTitle}</td><td>{r.total}</td></tr>):<tr><td colSpan={4}>سيتم عرض أسماء الطلاب المتميزين هنا بعد اعتماد النتائج.</td></tr>}</tbody></table></div></main>}
