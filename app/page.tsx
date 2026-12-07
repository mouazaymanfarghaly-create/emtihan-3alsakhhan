
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type ExamCard = {
  id: string;
  title: string;
  grade: string;
  description?: string;
};

export default function Home() {
  const [exams, setExams] = useState<ExamCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(
      query(collection(db, "exams"), where("published", "==", true))
    )
      .then((snap) =>
        setExams(
          snap.docs.map(
            (d) => ({ id: d.id, ...d.data() } as ExamCard)
          )
        )
      )
      .catch((err) => console.error("Could not load exams", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="home">
      <div className="top-line">
        <div className="top-inner">
          <span>من البارودي للطلاب ❤️</span>
          <span>رحلتك نحو التفوق تبدأ من هنا</span>
        </div>
      </div>

      <header className="header">
        <Link href="/" className="logo">
          <span className="logo-icon">🔥</span>
          <span>
            <strong>امتحان ع السخان</strong>
            <small>مع مستر عمرو البارودي</small>
          </span>
        </Link>

        <nav className="nav">
          <Link href="/">الرئيسية</Link>
          <a href="#exams">الامتحانات</a>
          <Link href="/leaderboard">أوائل الطلبة</Link>
          <Link href="/results">نتيجتي</Link>
        </nav>

        <Link href="/admin" className="admin-link">
          الإدارة
        </Link>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            منصة امتحانات الفيزياء
          </div>

          <h1>
            الفيزياء مش صعبة...
            <br />
            <span>لما تتدرب صح!</span>
          </h1>

          <p className="hero-description">
            اختبر مستواك، حل امتحانات متنوعة، وتابع تطورك
            خطوة بخطوة مع مستر عمرو البارودي.
          </p>

          <div className="hero-actions">
            <a href="#exams" className="primary-btn">
              ابدأ الاختبار <span>←</span>
            </a>
            <Link href="/results" className="secondary-btn">
              اعرف نتيجتك
            </Link>
          </div>

          <div className="hero-note">
            <span>✓</span>
            تدرب باستمرار، والنجاح هيكون من نصيبك
          </div>
        </div>

        <div className="teacher-area">
          <div className="teacher-decoration decoration-one" />
          <div className="teacher-decoration decoration-two" />

          <div className="teacher-frame">
            <img
              src="/teacher.png"
              alt="مستر عمرو البارودي"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
            <div className="teacher-placeholder">
              <span className="teacher-symbol">ع</span>
              <strong>مستر عمرو البارودي</strong>
              <small>معاك خطوة بخطوة</small>
            </div>
          </div>

          <div className="teacher-caption">
            <span className="caption-icon">✦</span>
            <span>
              <strong>مع مستر عمرو البارودي</strong>
              <small>من البارودي للطلاب ❤️</small>
            </span>
          </div>
        </div>

        <div className="hero-watermark">PHYSICS</div>
      </section>

      <section className="quick-links">
        <Link href="/results" className="quick-card">
          <span className="quick-icon result-icon">▤</span>
          <span>
            <strong>شوف نتيجتك</strong>
            <small>تابع درجاتك ونتائج امتحاناتك</small>
          </span>
          <b>←</b>
        </Link>

        <Link href="/leaderboard" className="quick-card">
          <span className="quick-icon star-icon">★</span>
          <span>
            <strong>أوائل الطلبة</strong>
            <small>اكتشف المتفوقين ونافسهم</small>
          </span>
          <b>←</b>
        </Link>
      </section>

      <section className="section" id="exams">
        <div className="section-heading">
          <div>
            <span className="section-kicker">ابدأ التحدي</span>
            <h2>الامتحانات المتاحة</h2>
            <p>اختار امتحانك وابدأ قياس مستواك</p>
          </div>
          <span className="section-mark">01</span>
        </div>

        {loading ? (
          <div className="empty-state">
            <span className="loader" />
            <p>جارٍ تحميل الامتحانات...</p>
          </div>
        ) : exams.length > 0 ? (
          <div className="exam-grid">
            {exams.map((exam, index) => (
              <article className="exam-card" key={exam.id}>
                <div className="exam-card-top">
                  <span className="exam-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="exam-tag">{exam.grade}</span>
                </div>

                <div className="exam-symbol">⚡</div>

                <h3>{exam.title}</h3>
                <p>
                  {exam.description ||
                    "اختبر معلوماتك وراجع مستواك في الفيزياء."}
                </p>

                <Link href={`/exam/${exam.id}`} className="exam-btn">
                  دخول الامتحان <span>←</span>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">📝</span>
            <h3>لا توجد امتحانات منشورة حاليًا</h3>
            <p>تابع الصفحة، وسيتم إضافة الامتحانات هنا.</p>
          </div>
        )}
      </section>

      <section className="grades-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">اختار مرحلتك</span>
            <h2>مستعد للتحدي؟</h2>
            <p>تدريبات وامتحانات تناسب مرحلتك الدراسية</p>
          </div>
          <span className="section-mark">02</span>
        </div>

        <div className="grades-grid">
          <div className="grade-card grade-two">
            <span className="grade-label">المرحلة الدراسية</span>
            <div className="grade-number">02</div>
            <h3>الصف الثاني الثانوي</h3>
            <p>امتحانات وتدريبات للمراجعة وتثبيت المعلومات.</p>
            <a href="#exams">شوف الامتحانات ←</a>
          </div>

          <div className="grade-card grade-three">
            <span className="grade-label">المرحلة الدراسية</span>
            <div className="grade-number">03</div>
            <h3>الصف الثالث الثانوي</h3>
            <p>تدريب على شكل أسئلة الامتحان والاستعداد للثانوية العامة.</p>
            <a href="#exams">شوف الامتحانات ←</a>
          </div>
        </div>
      </section>

      <section className="support">
        <div className="support-text">
          <span className="support-icon">☎</span>
          <div>
            <h3>محتاج مساعدة؟</h3>
            <p>فريق الدعم الفني موجود لمساعدتك.</p>
          </div>
        </div>

        <div className="support-numbers" dir="ltr">
          <a href="tel:01097260638">01097260638</a>
          <a href="tel:01153010662">01153010662</a>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-brand">
          <span>🔥</span>
          امتحان ع السخان
        </div>
        <p>مستر عمرو البارودي</p>
        <small>من البارودي للطلاب ❤️</small>
      </footer>

      <style jsx>{`
        .home {
          --green: #075b49;
          --deep: #064638;
          --olive: #858653;
          --light: #e9f0e7;
          --cream: #f8f9f5;
          --text: #173d32;
          --muted: #718078;
          direction: rtl;
          min-height: 100vh;
          background: var(--cream);
          color: var(--text);
          font-family: inherit;
          overflow: hidden;
        }

        .top-line {
          background: var(--deep);
          color: #eaf2e9;
          font-size: 12px;
        }

        .top-inner {
          max-width: 1160px;
          margin: auto;
          padding: 9px 24px;
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .header {
          max-width: 1160px;
          margin: auto;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 11px;
          color: var(--deep);
          text-decoration: none;
          flex-shrink: 0;
        }

        .logo-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          background: #e8eee2;
          border-radius: 14px;
          font-size: 22px;
        }

        .logo strong,
        .logo small {
          display: block;
        }

        .logo strong {
          font-size: 19px;
          font-weight: 900;
        }

        .logo small {
          margin-top: 3px;
          color: var(--muted);
          font-size: 11px;
        }

        .nav {
          display: flex;
          align-items: center;
          gap: 28px;
        }

        .nav a,
        .admin-link {
          color: #52665d;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
          transition: color 0.2s;
        }

        .nav a:hover,
        .admin-link:hover {
          color: var(--green);
        }

        .admin-link {
          border: 1px solid #dce5dc;
          border-radius: 10px;
          padding: 10px 17px;
        }

        .hero {
          max-width: 1160px;
          min-height: 420px;
          margin: 15px auto 0;
          padding: 55px 65px;
          border-radius: 27px;
          background:
            radial-gradient(circle at 12% 15%, #ffffff18 0 2px, transparent 3px),
            linear-gradient(125deg, #063f34 0%, #075d4c 58%, #117568 100%);
          color: white;
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          align-items: center;
          gap: 35px;
          position: relative;
          isolation: isolate;
        }

        .hero-content {
          position: relative;
          z-index: 2;
        }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          background: #ffffff16;
          border: 1px solid #ffffff30;
          color: #e1eddf;
          padding: 9px 15px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 700;
        }

        .eyebrow-dot {
          width: 7px;
          height: 7px;
          background: #c6c78b;
          border-radius: 50%;
        }

        .hero h1 {
          margin: 25px 0 15px;
          font-size: clamp(34px, 4.3vw, 55px);
          line-height: 1.35;
          font-weight: 900;
          letter-spacing: -1.5px;
        }

        .hero h1 span {
          color: #d7d8a2;
        }

        .hero-description {
          max-width: 490px;
          color: #d4e5dc;
          line-height: 2;
          font-size: 15px;
          margin: 0;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 30px;
        }

        .primary-btn,
        .secondary-btn {
          text-decoration: none;
          padding: 14px 22px;
          border-radius: 11px;
          font-size: 14px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          gap: 15px;
          transition: transform 0.2s, background 0.2s;
        }

        .primary-btn {
          background: #f7f8ef;
          color: var(--deep);
        }

        .secondary-btn {
          background: #858653;
          color: white;
        }

        .primary-btn:hover,
        .secondary-btn:hover {
          transform: translateY(-3px);
        }

        .hero-note {
          margin-top: 24px;
          color: #d7e7dc;
          font-size: 12px;
        }

        .hero-note span {
          color: #d9d9a1;
          margin-left: 7px;
        }

        .teacher-area {
          min-height: 300px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1;
        }

        .teacher-frame {
          width: min(100%, 340px);
          height: 285px;
          border: 8px solid #ffffff20;
          border-radius: 24px;
          background: linear-gradient(145deg, #d9e4cf, #aebd9f);
          position: relative;
          overflow: hidden;
          box-shadow: 0 22px 55px #00291e55;
        }

        .teacher-frame img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          z-index: 2;
        }

        .teacher-placeholder {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: var(--deep);
          gap: 12px;
        }

        .teacher-symbol {
          width: 83px;
          height: 83px;
          border-radius: 50%;
          background: #f4f5e8;
          display: grid;
          place-items: center;
          font-size: 38px;
          font-weight: 900;
        }

        .teacher-placeholder strong {
          font-size: 21px;
        }

        .teacher-placeholder small {
          color: #536e5e;
        }

        .teacher-caption {
          position: absolute;
          bottom: -7px;
          right: 5px;
          display: flex;
          align-items: center;
          gap: 10px;
          background: #f9faf2;
          color: var(--deep);
          padding: 12px 17px;
          border-radius: 13px;
          box-shadow: 0 9px 25px #00291e25;
        }

        .caption-icon {
          font-size: 23px;
          color: var(--olive);
        }

        .teacher-caption strong,
        .teacher-caption small {
          display: block;
        }

        .teacher-caption strong {
          font-size: 12px;
        }

        .teacher-caption small {
          color: var(--muted);
          font-size: 10px;
          margin-top: 4px;
        }

        .teacher-decoration {
          position: absolute;
          border: 1px solid #ffffff25;
          border-radius: 50%;
        }

        .decoration-one {
          width: 310px;
          height: 310px;
        }

        .decoration-two {
          width: 370px;
          height: 370px;
        }

        .hero-watermark {
          position: absolute;
          bottom: 12px;
          left: 25px;
          color: #ffffff09;
          font-size: 70px;
          font-weight: 900;
          letter-spacing: 5px;
          z-index: -1;
        }

        .quick-links {
          max-width: 1160px;
          margin: 27px auto 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .quick-card {
          background: white;
          border: 1px solid #e8ede5;
          border-radius: 17px;
          padding: 21px 23px;
          display: flex;
          align-items: center;
          gap: 15px;
          text-decoration: none;
          color: var(--text);
          box-shadow: 0 5px 20px #153d3010;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .quick-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 25px #153d3017;
        }

        .quick-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          font-size: 23px;
          flex-shrink: 0;
        }

        .result-icon {
          background: #e9f1e9;
          color: var(--green);
        }

        .star-icon {
          background: #f0efdf;
          color: #898751;
        }

        .quick-card strong,
        .quick-card small {
          display: block;
        }

        .quick-card strong {
          font-size: 15px;
        }

        .quick-card small {
          margin-top: 6px;
          color: var(--muted);
          font-size: 12px;
        }

        .quick-card b {
          margin-right: auto;
          color: var(--olive);
          font-size: 20px;
        }

        .section,
        .grades-section {
          max-width: 1160px;
          margin: 75px auto 0;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 25px;
        }

        .section-kicker {
          color: var(--olive);
          font-size: 12px;
          font-weight: 800;
        }

        .section-heading h2 {
          color: var(--deep);
          font-size: 27px;
          margin: 7px 0;
          font-weight: 900;
        }

        .section-heading p {
          color: var(--muted);
          font-size: 13px;
          margin: 0;
        }

        .section-mark {
          font-size: 42px;
          color: #e5eade;
          font-weight: 900;
        }

        .exam-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .exam-card {
          background: white;
          border: 1px solid #e6ece4;
          border-radius: 18px;
          padding: 23px;
          box-shadow: 0 7px 23px #153d300b;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .exam-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 13px 28px #153d3015;
        }

        .exam-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .exam-number {
          color: #c5cdbf;
          font-size: 22px;
          font-weight: 900;
        }

        .exam-tag {
          color: var(--green);
          background: #eaf2e9;
          padding: 7px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 800;
        }

        .exam-symbol {
          width: 49px;
          height: 49px;
          margin-top: 21px;
          border-radius: 14px;
          background: #f0f0e1;
          display: grid;
          place-items: center;
          color: #858653;
          font-size: 24px;
        }

        .exam-card h3 {
          margin: 17px 0 8px;
          font-size: 18px;
          color: var(--deep);
        }

        .exam-card p {
          min-height: 43px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.8;
          margin: 0 0 20px;
        }

        .exam-btn {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--green);
          color: white;
          text-decoration: none;
          padding: 12px 15px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 800;
        }

        .empty-state {
          background: white;
          border: 1px dashed #d6e1d5;
          border-radius: 18px;
          padding: 42px 20px;
          text-align: center;
          color: var(--muted);
        }

        .empty-state h3 {
          color: var(--deep);
          margin: 12px 0 7px;
        }

        .empty-state p {
          font-size: 13px;
          margin: 0;
        }

        .empty-icon {
          font-size: 30px;
        }

        .loader {
          display: inline-block;
          width: 25px;
          height: 25px;
          border: 3px solid #dce8dc;
          border-top-color: var(--green);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .grades-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .grade-card {
          border-radius: 19px;
          padding: 28px;
          position: relative;
          overflow: hidden;
          min-height: 210px;
        }

        .grade-two {
          background: #e9efe4;
        }

        .grade-three {
          background: #e5eee9;
        }

        .grade-label {
          font-size: 11px;
          color: #6c7d70;
          font-weight: 800;
        }

        .grade-number {
          position: absolute;
          left: 23px;
          top: 0;
          font-size: 100px;
          font-weight: 900;
          color: #0a594512;
          line-height: 1;
        }

        .grade-card h3 {
          margin: 20px 0 8px;
          color: var(--deep);
          font-size: 21px;
        }

        .grade-card p {
          color: #64766b;
          font-size: 13px;
          line-height: 1.8;
          max-width: 360px;
        }

        .grade-card a {
          display: inline-block;
          margin-top: 8px;
          color: var(--green);
          text-decoration: none;
          font-size: 13px;
          font-weight: 900;
        }

        .support {
          max-width: 1160px;
          margin: 65px auto 0;
          padding: 25px 30px;
          background: var(--deep);
          border-radius: 18px;
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .support-text {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .support-icon {
          width: 47px;
          height: 47px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #ffffff18;
          font-size: 21px;
        }

        .support h3 {
          margin: 0;
          font-size: 17px;
        }

        .support p {
          margin: 5px 0 0;
          color: #c4d9ce;
          font-size: 12px;
        }

        .support-numbers {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .support-numbers a {
          color: white;
          text-decoration: none;
          border: 1px solid #ffffff35;
          border-radius: 9px;
          padding: 10px 13px;
          font-size: 13px;
          font-weight: 700;
        }

        .footer {
          max-width: 1160px;
          margin: auto;
          padding: 32px 20px;
          text-align: center;
        }

        .footer-brand {
          color: var(--deep);
          font-size: 18px;
          font-weight: 900;
        }

        .footer-brand span {
          margin-left: 5px;
        }

        .footer p {
          color: #566b60;
          font-size: 13px;
          margin: 8px 0 4px;
          font-weight: 700;
        }

        .footer small {
          color: #929b91;
          font-size: 11px;
        }

        @media (max-width: 900px) {
          .header,
          .hero,
          .quick-links,
          .section,
          .grades-section,
          .support {
            margin-left: 20px;
            margin-right: 20px;
          }

          .hero {
            padding: 40px;
          }

          .nav {
            gap: 15px;
          }

          .nav a {
            font-size: 12px;
          }
        }

        @media (max-width: 650px) {
          .top-inner {
            justify-content: center;
          }

          .top-inner span:last-child {
            display: none;
          }

          .header {
            padding: 15px 17px;
            flex-wrap: wrap;
            margin-left: 0;
            margin-right: 0;
            gap: 13px;
          }

          .logo strong {
            font-size: 16px;
          }

          .logo-icon {
            width: 39px;
            height: 39px;
          }

          .nav {
            order: 3;
            width: 100%;
            justify-content: space-between;
            border-top: 1px solid #e8ece5;
            padding-top: 13px;
            gap: 8px;
          }

          .nav a {
            font-size: 11px;
          }

          .admin-link {
            font-size: 11px;
            padding: 8px 11px;
          }

          .hero {
            margin: 5px 12px 0;
            padding: 30px 23px 25px;
            grid-template-columns: 1fr;
            gap: 30px;
            border-radius: 20px;
          }

          .hero h1 {
            font-size: 35px;
            margin-top: 20px;
          }

          .hero-description {
            font-size: 13px;
          }

          .hero-actions {
            margin-top: 22px;
          }

          .primary-btn,
          .secondary-btn {
            padding: 12px 15px;
            font-size: 12px;
          }

          .teacher-area {
            min-height: 255px;
          }

          .teacher-frame {
            height: 225px;
            width: min(100%, 290px);
          }

          .teacher-caption {
            right: 0;
            bottom: -8px;
          }

          .quick-links {
            margin: 18px 12px 0;
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .quick-card {
            padding: 16px;
          }

          .section,
          .grades-section {
            margin: 55px 14px 0;
          }

          .section-heading h2 {
            font-size: 23px;
          }

          .section-mark {
            font-size: 32px;
          }

          .exam-grid,
          .grades-grid {
            grid-template-columns: 1fr;
          }

          .exam-card {
            padding: 20px;
          }

          .grade-card {
            min-height: 190px;
          }

          .support {
            margin: 45px 12px 0;
            padding: 22px 18px;
            align-items: flex-start;
            flex-direction: column;
          }

          .support-numbers {
            width: 100%;
          }

          .support-numbers a {
            flex: 1;
            text-align: center;
            font-size: 12px;
          }

          .footer {
            padding-bottom: 25px;
          }
        }
      `}</style>
    </main>
  );
}
