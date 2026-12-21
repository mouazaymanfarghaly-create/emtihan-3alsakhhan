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
      query(
        collection(db, "exams"),
        where("published", "==", true)
      )
    )
      .then((snap) => {
        setExams(
          snap.docs.map(
            (d) => ({
              ...d.data(),
              id: d.id,
            } as ExamCard)
          )
        );
      })
      .catch((err) =>
        console.error("Could not load exams", err)
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="home" dir="rtl">

      {/* Header */}

      <header className="main-header" dir="ltr">

        <Link href="/" className="brand" dir="rtl">
          <img
            src="/logo.png"
            className="brand-logo"
            alt="Logo"
          />

          <span className="brand-divider" />

          <strong>امتحان ع السخان 🔥</strong>
        </Link>

        <nav className="main-nav" dir="rtl">

          <Link href="/" className="active">
            ⌂ الرئيسية
          </Link>

          <Link href="/results">
            ▤ شوف درجتك
          </Link>

          <Link href="/leaderboard">
            🏆 أوائل الطلبة
          </Link>

          <a href="#support">
            🎧 الدعم
          </a>

        </nav>

        <Link
          href="/admin"
          className="teacher-account"
          dir="rtl"
        >
          👤 مستر عمرو البارودي
        </Link>

      </header>

      {/* Hero Section */}

      <section className="hero">

        <div className="hero-copy">

          <div className="hero-title-row">
            <span className="fire">🔥</span>
            <h1>امتحان ع السخان</h1>
          </div>

          <div className="teacher-name">
            مع مستر عمرو البارودي
          </div>

          <p className="hero-motto">
            أنت قدها .. ومستقبلك يستحق الأفضل
          </p>

          <div className="hero-bottom">
            🎓 مذاكرة بذكاء ونجاح بإذن الله
          </div>

        </div>

        <div className="hero-photo">
          <img
            src="/teacher.webp"
            alt="مستر عمرو البارودي"
          />
        </div>

      </section>

      {/* Quick Navigation */}

      <section className="quick-cards">

        <Link href="#exams" className="quick-card">
          <span className="quick-icon">📝</span>
          <strong>الامتحانات المتاحة</strong>
          <p>ابدأ الامتحان الآن</p>
          <span className="card-arrow">←</span>
        </Link>

        <Link href="/results" className="quick-card">
          <span className="quick-icon">📋</span>
          <strong>شوف درجتك</strong>
          <p>اعرف نتيجتك بسهولة</p>
          <span className="card-arrow">←</span>
        </Link>

        <Link href="/leaderboard" className="quick-card">
          <span className="quick-icon">🏆</span>
          <strong>أوائل الطلبة</strong>
          <p>تعرف على قائمة الأوائل</p>
          <span className="card-arrow">←</span>
        </Link>

      </section>

      {/* Administration Preview */}

      <section className="dashboard-preview">

        <aside className="dashboard-sidebar">

          <div className="sidebar-logo">⚛</div>

          <Link href="/admin" className="sidebar-item selected">
            ⌂ لوحة التحكم
          </Link>

          <Link href="/admin" className="sidebar-item">
            ▤ إدارة الامتحانات
          </Link>

          <Link href="/admin" className="sidebar-item">
            👥 إدارة الطلاب
          </Link>

          <Link href="/leaderboard" className="sidebar-item">
            🏆 أوائل الطلبة
          </Link>

          <Link href="/admin" className="sidebar-item">
            ⚙ الإعدادات
          </Link>

        </aside>

        <div className="dashboard-content">

          <div className="dashboard-heading">
            <h2>لوحة الإدارة</h2>

            <Link href="/admin" className="dashboard-avatar">
              👨🏻‍🏫
            </Link>
          </div>

          <div className="stats-grid">

            <div className="stat-box stat-one">
              <strong>الامتحانات المنشورة</strong>
              <b>{loading ? "..." : exams.length}</b>
            </div>

            <div className="stat-box stat-two">
              <strong>الامتحانات المتاحة</strong>
              <b>{loading ? "..." : exams.length}</b>
            </div>

            <Link
              href="/leaderboard"
              className="stat-box stat-three"
            >
              <strong>أوائل الطلبة</strong>
              <b>🏆 عرض القائمة</b>
            </Link>

          </div>

          <div className="latest-panel">

            <div className="panel-heading">
              <strong>آخر الامتحانات</strong>
              <a href="#exams">عرض الكل</a>
            </div>

            {loading ? (
              <p>جارٍ تحميل الامتحانات...</p>
            ) : exams.length > 0 ? (
              exams.slice(0, 3).map((exam) => (
                <Link
                  key={exam.id}
                  href={`/exam/${exam.id}`}
                  className="latest-exam"
                >
                  <span>📄</span>

                  <div>
                    <strong>{exam.title}</strong>
                    <small>{exam.grade}</small>
                  </div>

                  <span className="published">
                    منشور
                  </span>
                </Link>
              ))
            ) : (
              <p>لا توجد امتحانات منشورة حاليًا</p>
            )}

          </div>

          <div className="dashboard-footer">
            <Link href="/admin">
              الدخول إلى لوحة الإدارة ←
            </Link>
          </div>

        </div>

      </section>

      {/* Available Exams */}

      <section className="exams-section" id="exams">

        <div className="section-title">
          <span>ابدأ التحدي</span>
          <h2>الامتحانات المتاحة</h2>
          <p>
            اختار امتحانك وابدأ قياس مستواك مع مستر عمرو البارودي
          </p>
        </div>

        {loading ? (
          <div className="empty-state">
            جارٍ تحميل الامتحانات...
          </div>
        ) : exams.length > 0 ? (
          <div className="exam-grid">

            {exams.map((exam, index) => (

              <article className="exam-card" key={exam.id}>

                <div className="exam-card-top">
                  <span className="exam-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="exam-grade">
                    {exam.grade}
                  </span>
                </div>

                <div className="exam-symbol">⚡</div>

                <h3>{exam.title}</h3>

                <p>
                  {exam.description ||
                    "اختبر معلوماتك وراجع مستواك في الفيزياء."}
                </p>

                <Link
                  href={`/exam/${exam.id}`}
                  className="exam-button"
                >
                  دخول الامتحان ←
                </Link>

              </article>

            ))}

          </div>
        ) : (
          <div className="empty-state">
            <span>📝</span>
            <h3>لا توجد امتحانات منشورة حاليًا</h3>
            <p>تابع الصفحة، وسيتم إضافة الامتحانات هنا.</p>
          </div>
        )}

      </section>

      {/* Support */}

      <section className="support-section" id="support">

        <div>
          <h2>محتاج مساعدة؟</h2>
          <p>فريق الدعم موجود لمساعدتك</p>
        </div>

        <div className="support-numbers" dir="ltr">
          <a href="tel:01097260638">
            01097260638
          </a>

          <a href="tel:01153010662">
            01153010662
          </a>
        </div>

      </section>

      {/* Footer */}

      <footer className="footer">
        <strong>امتحان ع السخان 🔥</strong>
        <p>مستر عمرو البارودي</p>
        <small>من البارودي للطلاب ❤️</small>
      </footer>

      <style jsx>{`

        .home {
          --deep: #390014;
          --burgundy: #490018;
          --red: #a20d3d;
          --pink: #f7e8eb;
          --gold: #e5ac50;
          --ink: #380b1b;
          --muted: #785b65;

          min-height: 100vh;
          background: #fff8f9;
          color: var(--ink);
          overflow: hidden;
          font-family: inherit;
        }

        .main-header {
          width: calc(100% - 24px);
          max-width: 1500px;
          min-height: 78px;
          margin: 6px auto 0;
          padding: 10px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          color: white;
          background: linear-gradient(
            110deg,
            #31000e,
            #59001e,
            #31000e
          );
          border: 1px solid #791332;
          border-radius: 35px;
          box-shadow: 0 5px 18px #49001825;
          box-sizing: border-box;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
          text-decoration: none;
          white-space: nowrap;
        }

        .brand-logo {
          width: 65px;
          height: 52px;
          object-fit: contain;
          opacity: 0.8;
        }

        .brand-divider {
          width: 1px;
          height: 38px;
          background: #e5ac50;
          opacity: 0.7;
        }

        .brand strong {
          font-size: 22px;
          font-weight: 900;
        }

        .main-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }

        .main-nav a {
          padding: 12px 15px;
          color: white;
          text-decoration: none;
          font-size: 15px;
          font-weight: 800;
          border-radius: 25px;
          transition: 0.2s;
        }

        .main-nav a:hover,
        .main-nav a.active {
          background: #a20d3d;
        }

        .teacher-account {
          color: white;
          text-decoration: none;
          font-size: 15px;
          font-weight: 800;
          white-space: nowrap;
        }

        .hero {
          max-width: 1500px;
          width: calc(100% - 24px);
          min-height: 360px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 0.9fr;
          background: linear-gradient(
            135deg,
            #fffafb,
            #f4dce3
          );
          overflow: hidden;
          border-radius: 0 0 22px 22px;
        }

        .hero-copy {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 30px 20px;
        }

        .hero-title-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .hero-title-row h1 {
          margin: 0;
          color: var(--burgundy);
          font-size: clamp(34px, 4.5vw, 65px);
          font-weight: 900;
          line-height: 1.4;
        }

        .fire {
          font-size: 50px;
        }

        .teacher-name {
          margin-top: 12px;
          padding: 8px 35px;
          color: #ffd28a;
          background: var(--burgundy);
          border: 1px solid var(--gold);
          border-radius: 40px;
          font-size: clamp(20px, 2.4vw, 32px);
          font-weight: 900;
        }

        .hero-motto {
          color: var(--ink);
          font-size: clamp(19px, 2.2vw, 28px);
          font-weight: 900;
          margin: 16px 0 12px;
        }

        .hero-bottom {
          padding: 9px 24px;
          color: var(--burgundy);
          background: #efd0da;
          border-radius: 30px;
          font-size: 17px;
          font-weight: 800;
        }

        .hero-photo {
          position: relative;
          min-height: 360px;
          overflow: hidden;
          background: var(--deep);
        }

        .hero-photo img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 25%;
        }

        .quick-cards {
          width: calc(100% - 70px);
          max-width: 1400px;
          margin: 20px auto 0;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .quick-card {
          min-height: 185px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          color: var(--ink);
          background: linear-gradient(
            145deg,
            #ffffff,
            #f8e8ed
          );
          border: 1px solid #e6cbd4;
          border-radius: 22px;
          box-shadow: 0 5px 15px #49001815;
          text-decoration: none;
          transition: transform 0.2s;
        }

        .quick-card:hover {
          transform: translateY(-4px);
        }

        .quick-card::after {
          content: "";
          position: absolute;
          width: 100px;
          height: 100px;
          left: -40px;
          bottom: -65px;
          background: var(--red);
          transform: rotate(45deg);
        }

        .quick-icon {
          font-size: 48px;
        }

        .quick-card strong {
          font-size: 23px;
          font-weight: 900;
        }

        .quick-card p {
          margin: 5px 0 10px;
          color: var(--muted);
          font-size: 15px;
        }

        .card-arrow {
          display: grid;
          place-items: center;
          width: 48px;
          height: 30px;
          color: white;
          background: var(--burgundy);
          border-radius: 20px;
        }

        .dashboard-preview {
          width: calc(100% - 70px);
          max-width: 1400px;
          margin: 22px auto 0;
          display: flex;
          direction: ltr;
          overflow: hidden;
          background: white;
          border: 1px solid #e8cbd5;
          border-radius: 22px;
          box-shadow: 0 6px 18px #49001812;
        }

        .dashboard-sidebar {
          width: 210px;
          flex-shrink: 0;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 5px;
          direction: rtl;
          color: white;
          background: linear-gradient(
            180deg,
            #490018,
            #29000d
          );
        }

        .sidebar-logo {
          text-align: center;
          color: var(--gold);
          font-size: 45px;
        }

        .sidebar-item {
          padding: 11px;
          color: white;
          text-decoration: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 800;
        }

        .sidebar-item:hover,
        .sidebar-item.selected {
          background: var(--red);
        }

        .dashboard-content {
          flex: 1;
          min-width: 0;
          direction: rtl;
          background: #fff8fa;
        }

        .dashboard-heading {
          padding: 12px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #f5e2e8;
          border-bottom: 1px solid #e6cbd4;
        }

        .dashboard-heading h2 {
          margin: 0;
          font-size: 21px;
        }

        .dashboard-avatar {
          text-decoration: none;
          font-size: 25px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          padding: 15px;
        }

        .stat-box {
          min-height: 75px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 5px;
          border-radius: 12px;
          text-decoration: none;
        }

        .stat-one {
          background: #f2d3df;
          color: #740c32;
        }

        .stat-two {
          background: #f9e9d1;
          color: #80521b;
        }

        .stat-three {
          background: #f4dce0;
          color: #7d1833;
        }

        .stat-box strong {
          font-size: 14px;
        }

        .stat-box b {
          font-size: 22px;
        }

        .latest-panel {
          margin: 0 15px 15px;
          padding: 15px;
          background: white;
          border: 1px solid #ead5dc;
          border-radius: 14px;
        }

        .panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 10px;
          border-bottom: 1px solid #ead5dc;
        }

        .panel-heading a,
        .dashboard-footer a {
          color: var(--red);
          text-decoration: none;
          font-weight: 800;
        }

        .latest-exam {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 0;
          color: var(--ink);
          text-decoration: none;
          border-bottom: 1px solid #f1e3e8;
        }

        .latest-exam div {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .latest-exam small {
          color: var(--muted);
        }

        .published {
          padding: 5px 10px;
          color: #6f1233;
          background: #f5dce5;
          border-radius: 20px;
          font-size: 12px;
        }

        .dashboard-footer {
          padding: 10px 20px 15px;
          font-size: 13px;
        }

        .exams-section {
          width: calc(100% - 70px);
          max-width: 1400px;
          margin: 45px auto 0;
        }

        .section-title {
          text-align: center;
          margin-bottom: 22px;
        }

        .section-title span {
          color: #a4772d;
          font-weight: 900;
        }

        .section-title h2 {
          color: var(--burgundy);
          font-size: 32px;
          margin: 5px 0;
        }

        .section-title p {
          color: var(--muted);
        }

        .exam-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .exam-card {
          padding: 22px;
          background: white;
          border: 1px solid #ead2da;
          border-radius: 18px;
          box-shadow: 0 5px 15px #4900180b;
        }

        .exam-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .exam-number {
          color: #c6a3af;
          font-size: 22px;
          font-weight: 900;
        }

        .exam-grade {
          padding: 6px 12px;
          background: #f6e2e9;
          color: var(--burgundy);
          border-radius: 20px;
          font-size: 12px;
          font-weight: 800;
        }

        .exam-symbol {
          margin-top: 15px;
          font-size: 30px;
        }

        .exam-card h3 {
          color: var(--burgundy);
          font-size: 20px;
        }

        .exam-card p {
          color: var(--muted);
          line-height: 1.8;
        }

        .exam-button {
          display: block;
          padding: 12px;
          color: white;
          background: var(--burgundy);
          border-radius: 10px;
          text-align: center;
          text-decoration: none;
          font-weight: 800;
        }

        .exam-button:hover {
          background: var(--red);
        }

        .empty-state {
          padding: 35px 20px;
          text-align: center;
          background: white;
          border: 1px dashed #d8aebb;
          border-radius: 16px;
          color: var(--muted);
        }

        .support-section {
          width: calc(100% - 70px);
          max-width: 1400px;
          margin: 40px auto 0;
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          color: white;
          background: var(--burgundy);
          border-radius: 18px;
          box-sizing: border-box;
        }

        .support-section h2 {
          margin: 0;
        }

        .support-section p {
          color: #f0cbd7;
        }

        .support-numbers {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .support-numbers a {
          padding: 10px 14px;
          color: white;
          border: 1px solid #ffffff60;
          border-radius: 10px;
          text-decoration: none;
          font-weight: 800;
        }

        .footer {
          padding: 30px 15px;
          text-align: center;
        }

        .footer strong {
          color: var(--burgundy);
          font-size: 20px;
        }

        .footer p,
        .footer small {
          color: var(--muted);
        }

        @media (max-width: 1100px) {

          .main-header {
            flex-wrap: wrap;
            justify-content: center;
          }

          .main-nav a {
            font-size: 13px;
            padding: 9px;
          }

          .brand strong {
            font-size: 18px;
          }

          .dashboard-sidebar {
            width: 170px;
          }

        }

        @media (max-width: 760px) {

          .main-header {
            width: calc(100% - 16px);
            border-radius: 20px;
            padding: 12px;
          }

          .brand-logo {
            width: 42px;
            height: 35px;
          }

          .brand strong {
            font-size: 15px;
          }

          .teacher-account {
            font-size: 12px;
          }

          .main-nav {
            width: 100%;
            flex-wrap: wrap;
            gap: 4px;
          }

          .main-nav a {
            font-size: 11px;
            padding: 8px;
          }

          .hero {
            width: calc(100% - 16px);
            grid-template-columns: 1fr;
          }

          .hero-photo {
            grid-row: 1;
            min-height: 280px;
          }

          .hero-photo img {
            object-position: center 20%;
          }

          .hero-copy {
            padding: 22px 12px;
          }

          .hero-title-row h1 {
            font-size: 32px;
          }

          .fire {
            font-size: 32px;
          }

          .teacher-name {
            font-size: 19px;
            padding: 7px 20px;
          }

          .hero-motto {
            font-size: 18px;
          }

          .hero-bottom {
            font-size: 14px;
          }

          .quick-cards {
            width: calc(100% - 24px);
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .quick-card {
            min-height: 145px;
          }

          .quick-icon {
            font-size: 38px;
          }

          .quick-card strong {
            font-size: 19px;
          }

          .dashboard-preview {
            width: calc(100% - 24px);
            flex-direction: column;
          }

          .dashboard-sidebar {
            width: auto;
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
          }

          .sidebar-logo {
            display: none;
          }

          .sidebar-item {
            font-size: 11px;
            padding: 8px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .exams-section {
            width: calc(100% - 24px);
          }

          .exam-grid {
            grid-template-columns: 1fr;
          }

          .support-section {
            width: calc(100% - 24px);
            flex-direction: column;
            align-items: flex-start;
          }

        }

      `}</style>

    </main>
  );
}
