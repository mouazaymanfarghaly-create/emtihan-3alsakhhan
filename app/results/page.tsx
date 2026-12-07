"use client";
import { useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function ResultsPage(){
 const [form,setForm]=useState({name:"",email:"",phone:"",parentPhone:""});const [result,setResult]=useState<{total:number;examTitle:string}|null>(null);const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 async function search(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");setResult(null);
 try{const snap=await getDocs(query(collection(db,"submissions"),where("student.email","==",form.email),where("released","==",true)));const found=snap.docs.map(d=>d.data()).find(d=>d.student.name.trim()===form.name.trim()&&d.student.phone===form.phone&&d.student.parentPhone===form.parentPhone);if(found)setResult({total:Number(found.total||0),examTitle:String(found.examTitle||"الامتحان")});else setMessage("لم يتم العثور على نتيجة منشورة تطابق البيانات. تأكد من البيانات أو انتظر إعلان النتيجة.");}
 catch{setMessage("تعذر الاستعلام عن النتيجة. راجع إعدادات Firebase.");}finally{setBusy(false)}}
 return <main className="container section"><a href="/">← الرئيسية</a><h1>شوف درجتك</h1><p className="muted">أدخل نفس البيانات التي سجلت بها في الامتحان.</p><form className="form card" onSubmit={search}>{([["name","اسم الطالب"],["email","البريد الإلكتروني"],["phone","رقم هاتف الطالب"],["parentPhone","رقم هاتف ولي الأمر"]] as const).map(([k,l])=><div className="field" key={k}><label>{l}</label><input required type={k==="email"?"email":"text"} value={form[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))}/></div>)}<button className="btn" disabled={busy}>{busy?"جارٍ البحث...":"عرض النتيجة"}</button></form>
 {result&&<div className="card section"><span className="badge">{result.examTitle}</span><h2>درجتك المنشورة</h2><h1>{result.total}</h1><p>بالتوفيق دائمًا ❤️</p></div>}{message&&<p className="notice">{message}</p>}<div className="card section"><h3>الدعم</h3><p dir="ltr">01097260638<br/>01153010662</p></div></main>;
}
