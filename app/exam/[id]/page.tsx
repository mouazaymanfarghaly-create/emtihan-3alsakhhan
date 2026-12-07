"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import type { Exam, StudentInfo } from "@/lib/types";

export default function ExamPage() {
  const { id } = useParams<{id:string}>(); const router = useRouter();
  const [exam,setExam]=useState<Exam|null>(null); const [loading,setLoading]=useState(true);
  const [student,setStudent]=useState<StudentInfo>({name:"",email:"",phone:"",parentPhone:"",governorate:"",studentType:"سنتر",centerName:""});
  const [answers,setAnswers]=useState<Record<string,number[]|string>>({}); const [error,setError]=useState(""); const [done,setDone]=useState(false);
  useEffect(()=>{getDoc(doc(db,"exams",id)).then(s=>{if(s.exists())setExam({id:s.id,...s.data()} as Exam);setLoading(false)}).catch(()=>{setError("تعذر تحميل الامتحان");setLoading(false)})},[id]);
  const update=(key:keyof StudentInfo,value:string)=>setStudent(p=>({...p,[key]:value}));
  async function submit(e:React.FormEvent){e.preventDefault();setError("");
    if(!student.name||!student.email||!student.phone||!student.parentPhone||!student.governorate||(student.studentType==="سنتر"&&!student.centerName)){setError("من فضلك أكمل بيانات التسجيل.");return}
    try{const credential=auth.currentUser?null:await signInAnonymously(auth);const uid=auth.currentUser?.uid||credential?.user.uid;
      const grading=exam!.questions.map(q=>{const a=answers[q.id];if(q.type==="essay")return {questionId:q.id,answer:String(a||""),earned:0};const chosen=Array.isArray(a)?a:[];const correct=q.correctAnswers||[];const ok=chosen.length===correct.length&&correct.every(n=>chosen.includes(n));return {questionId:q.id,answer:chosen,earned:ok?q.points:0}});
      await addDoc(collection(db,"submissions"),{examId:id,examTitle:exam!.title,student,answers:grading,uid,totalAuto:grading.reduce((s,a)=>s+a.earned,0),essayTotal:0,total:grading.reduce((s,a)=>s+a.earned,0),released:false,createdAt:serverTimestamp()});
      setDone(true);
    }catch(err){console.error(err);setError("لم نتمكن من تسليم الامتحان. تأكد من إعداد Firebase وقواعد Firestore.")}}
  if(loading)return <main className="container section">جارٍ تحميل الامتحان...</main>;
  if(done)return <main className="container section center"><div className="card"><h1>تم تسليم الامتحان بنجاح</h1><p>شكرًا لمشاركتك. سيتم إعلان النتيجة بعد مراجعة الإجابات.</p><Link className="btn" href="/">العودة للرئيسية</Link></div></main>;
  if(!exam)return <main className="container section"><p className="error">{error||"الامتحان غير موجود."}</p><Link href="/">الرئيسية</Link></main>;
  return <main className="container section"><Link href="/">← الرئيسية</Link><h1>{exam.title}</h1><p className="muted">{exam.description}</p><form className="form" onSubmit={submit}><div className="card"><h2>بيانات الطالب</h2>
    {([["name","اسم الطالب"],["email","البريد الإلكتروني"],["phone","رقم هاتف الطالب"],["parentPhone","رقم هاتف ولي الأمر"],["governorate","المحافظة"]] as const).map(([k,l])=><div className="field" key={k}><label>{l}</label><input required type={k==="email"?"email":"text"} value={student[k]} onChange={e=>update(k,e.target.value)}/></div>)}
    <div className="field"><label>نوع الطالب</label><select value={student.studentType} onChange={e=>update("studentType",e.target.value)}><option>سنتر</option><option>أونلاين</option></select></div>
    {student.studentType==="سنتر"&&<div className="field"><label>اسم السنتر</label><input required value={student.centerName} onChange={e=>update("centerName",e.target.value)}/></div>}</div>
    <h2>أسئلة الامتحان</h2>{exam.questions.map((q,i)=><div className="question" key={q.id}><h3>{i+1}. {q.text}</h3><p className="muted">الدرجة: {q.points}</p>{q.type==="essay"?<textarea required value={String(answers[q.id]||"")} onChange={e=>setAnswers(p=>({...p,[q.id]:e.target.value}))}/>:<><p className="small muted">يمكن اختيار حتى {q.maxSelections||1} إجابة</p>{(q.options||[]).map((o,n)=><label className="option" key={n}><input type="checkbox" checked={(Array.isArray(answers[q.id])?answers[q.id] as number[]:[]).includes(n)} onChange={e=>setAnswers(p=>{const old=Array.isArray(p[q.id])?p[q.id] as number[]:[];const next=e.target.checked?[...old,n]:old.filter(x=>x!==n);return {...p,[q.id]:next.slice(0,q.maxSelections||1)}})}/>{o}</label>)}</>}</div>)}
    {error&&<p className="error">{error}</p>}<button className="btn" type="submit">تسليم الامتحان</button></form></main>;
}
