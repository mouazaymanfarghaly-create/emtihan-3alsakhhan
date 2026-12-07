"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

type ExamCard = { id: string; title: string; grade: string; description?: string };

export default function Home() {
  const [exams, setExams] = useState<ExamCard[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getDocs(query(collection(db, "exams"), where("published", "==", true)))
      .then(snap => setExams(snap.docs.map(d => ({ id: d.id, ...d.data() } as ExamCard))))
      .catch(err => console.error("Could not load exams", err))
      .finally(() => setLoading(false));
  }, []);

  return <main className="container">
    <header className="nav"><Link className="brand" href="/">امتحان ع السخان 🔥</Link><nav className="navlinks"><Link href="/results">شوف درجتك</Link><Link href="/leaderboard">أوائل الطلبة</Link><Link href="/admin">الإدارة</Link></nav></header>
    <section className="hero"><div><span className="badge">من البارودي للطلاب ❤️</span><h1>امتحان ع السخان 🔥</h1><h2 style={{color:"#dcefe5"}}>مع مستر عمرو البارودي</h2><p>اختبر مستواك، تابع تقدمك، واستعد للامتحان بثقة.</p><div className="actions"><a className="btn light" href="#exams">ابدأ الامتحان</a><Link className="btn olive" href="/results">شوف درجتك</Link></div></div><div className="teacher-art">مستر عمرو البارودي<br/><span className="small">معاك خطوة بخطوة</span></div></section>
    <section className="section" id="exams"><h2>الامتحانات المتاحة</h2><div className="grid">{loading ? <div className="card">جارٍ تحميل الامتحانات...</div> : exams.length ? exams.map(e=><article className="card" key={e.id}><span className="badge">{e.grade}</span><h3>{e.title}</h3><p className="muted">{e.description || "اختبر معلوماتك وراجع مستواك."}</p><Link className="btn" href={`/exam/${e.id}`}>دخول الامتحان</Link></article>) : <div className="card"><h3>لا توجد امتحانات منشورة حاليًا</h3><p className="muted">تابع الصفحة، وسيتم إضافة الامتحانات هنا.</p></div>}</div></section>
    <section className="section"><div className="grid"><div className="card"><h3>الصف الثاني الثانوي</h3><p className="muted">امتحانات وتدريبات للمراجعة.</p></div><div className="card"><h3>الصف الثالث الثانوي</h3><p className="muted">تدريب على شكل أسئلة الامتحان.</p></div><div className="card"><h3>الدعم الفني</h3><p dir="ltr">01097260638<br/>01153010662</p></div></div></section>
    <footer className="footer">مستر عمرو البارودي</footer>
  </main>;
}
