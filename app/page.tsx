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
    <main className="home" dir="rtl">
      <header className="main-header" dir="ltr">
        <Link href="/" className="brand" dir="rtl">
          <span className="atom">⚛</span>
          <span className="brand-divider" />
          <strong>امتحان ع السخان 🔥</strong>
        </Link>

        <nav className="main-nav" dir="rtl">
          <Link href="/" className="active">
            <span>⌂</span> الرئيسية
          </Link>
          <Link href="/results">
            <span>▥</span> شوف درجتك
          </Link>
          <Link href="/leaderboard">
            <span>🏆</span> أوائل الطلبة
          </Link>
          <a href="#support">
            <span>♧</span> الدعم
          </a>
        </nav>

        <Link href="/admin" className="teacher-account" dir="rtl">
          <span className="account-icon">♟</span>
          <strong>مستر عمرو البارودي</strong>
        </Link>
      </header>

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
            <span>🎓</span>
            مذاكرة بذكاء ونجاح بإذن الله
          </div>
        </div>

        <div className="hero-photo">
          <div className="formula">E = mc²</div>
          <div className="atom-decoration">⚛</div>
          <img
            src="/teacher.png"
            alt="مستر عمرو البارودي"
          />
        </div>
      </section>

      <section className="quick-cards">
        <Link href="/leaderboard" className="quick-card">
          <span className="quick-icon trophy">🏆</span>
          <strong>أوائل الطلبة</strong>
          <p>تعرف على قائمة الأوائل</p>
          <span className="card-arrow">←</span>
        </Link>

        <Link href="/results" className="quick-card">
          <span className="quick-icon clipboard">▤</span>
          <strong>شوف درجتك</strong>
          <p>اعرف نتيجتك بسهولة</p>
          <span className="card-arrow">←</span>
        </Link>

        <a href="#exams" className="quick-card">
          <span className="quick-icon pencil">📝</span>
          <strong>الامتحانات المتاحة</strong>
          <p>ابدأ الامتحان الآن</p>
          <span className="card-arrow">←</span>
        </a>
      </section>

      <section className="dashboard-preview">
        <aside className="dashboard-sidebar">
          <div className="sidebar-logo">⚛</div>
          <Link href="/admin" className="sidebar-item selected">
            <span>⌂</span> لوحة التحكم
          </Link>
          <Link href="/admin" className="sidebar-item">
            <span>▤</span> إدارة الامتحانات
          </Link>
          <Link href="/admin" className="sidebar-item">
            <span>♟</span> إدارة الطلاب
          </Link>
          <Link href="/leaderboard" className="sidebar-item">
            <span>🏆</span> الأوائل
          </Link>
          <Link href="/admin" className="sidebar-item">
            <span>⚙</span> الإعدادات
          </Link>
        </aside>

        <div className="dashboard-content" dir="rtl">
          <div className="dashboard-heading">
            <h2>▥ لوحة الإدارة</h2>
            <Link href="/admin" className="dashboard-avatar">
              👨🏻‍🏫
            </Link>
          </div>

          <div className="stats-grid">
            <div className="stat-box blue-stat">
              <div>
                <strong>الامتحانات المنشورة</strong>
                <b>{loading ? "..." : exams.length}</b>
              </div>
              <span>▤</span>
            </div>

            <div className="stat-box green-stat">
              <div>
                <strong>الامتحانات المتاحة</strong>
                <b>{loading ? "..." : exams.length}</b>
              </div>
              <span>✓</span>
            </div>

            <div className="stat-box gold-stat">
              <div>
                <strong>أوائل الطلبة</strong>
                <b>عرض القائمة</b>
              </div>
              <span>🏆</span>
            </div>
          </div>

          <div className="dashboard-lower">
            <div className="chart-panel">
              <div className="panel-heading">
                <strong>إحصائيات المنصة</strong>
                <span>نظرة عامة</span>
              </div>

              <div className="chart-area">
                <div className="chart-labels">
                  <span>100</span>
                  <span>75</span>
                  <span>50</span>
                  <span>25</span>
                </div>
                <svg
                  viewBox="0 0 600 150"
                  preserveAspectRatio="none"
                  className="chart"
                  aria-label="رسم توضيحي"
                >
                  <defs>
                    <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#218b75" stopOpacity=".22" />
                      <stop offset="100%" stopColor="#218b75" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 125 L65 112 L130 83 L195 105 L260 72 L325 75 L390 48 L455 70 L520 28 L600 28 L600 150 L0 150 Z"
                    fill="url(#chartFill)"
                  />
                  <path
                    d="M0 125 L65 112 L130 83 L195 105 L260 72 L325 75 L390 48 L455 70 L520 28 L600 28"
                    fill="none"
                    stroke="#218b75"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                  />
                  {[0, 65, 130, 195, 260, 325, 390, 455, 520, 600].map(
                    (x, i) => {
                      const y = [125, 112, 83, 105, 72, 75, 48, 70, 28, 28][i];
                      return (
                        <circle
                          key={x}
                          cx={x}
                          cy={y}
                          r="4"
                          fill="#218b75"
                        />
                      );
                    }
                  )}
                </svg>
              </div>
              <div className="chart-caption">
                <span>متابعة نشاط المنصة</span>
                <span>رسم توضيحي</span>
              </div>
            </div>

            <div className="latest-panel">
              <div className="panel-heading">
                <strong>آخر الامتحانات</strong>
                <Link href="#exams">عرض الكل</Link>
              </div>

              {loading ? (
                <p className="latest-empty">جارٍ تحميل الامتحانات...</p>
              ) : exams.length > 0 ? (
                <div className="latest-list">
                  {exams.slice(0, 3).map((exam) => (
                    <Link
                      href={`/exam/${exam.id}`}
                      className="latest-exam"
                      key={exam.id}
                    >
                      <span className="latest-file">▤</span>
                      <span className="latest-info">
                        <strong>{exam.title}</strong>
                        <small>{exam.grade}</small>
                      </span>
                      <span className="published">منشور</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="latest-empty">
                  لا توجد امتحانات منشورة حاليًا
                </p>
              )}
            </div>
          </div>

          <div className="dashboard-footer">
            <span>منصة امتحان ع السخان</span>
            <Link href="/admin">الدخول إلى لوحة الإدارة ←</Link>
          </div>
        </div>
      </section>

      <section className="exams-section" id="exams">
        <div className="section-title">
          <span>ابدأ التحدي</span>
          <h2>الامتحانات المتاحة</h2>
          <p>اختار امتحانك وابدأ قياس مستواك مع مستر عمرو البارودي</p>
        </div>

        {loading ? (
          <div className="empty-state">جارٍ تحميل الامتحانات...</div>
        ) : exams.length > 0 ? (
          <div className="exam-grid">
            {exams.map((exam, index) => (
              <article className="exam-card" key={exam.id}>
                <div className="exam-card-top">
                  <span className="exam-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="exam-grade">{exam.grade}</span>
                </div>
                <div className="exam-symbol">⚡</div>
                <h3>{exam.title}</h3>
                <p>
                  {exam.description ||
                    "اختبر معلوماتك وراجع مستواك في الفيزياء."}
                </p>
                <Link href={`/exam/${exam.id}`} className="exam-button">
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

      <section className="support-section" id="support">
        <div>
          <h2>محتاج مساعدة؟</h2>
          <p>فريق الدعم موجود لمساعدتك</p>
        </div>
        <div className="support-numbers" dir="ltr">
          <a href="tel:01097260638">01097260638</a>
          <a href="tel:01153010662">01153010662</a>
        </div>
      </section>

      <footer className="footer">
        <strong>امتحان ع السخان 🔥</strong>
        <p>مستر عمرو البارودي</p>
        <small>من البارودي للطلاب ❤️</small>
      </footer>

      <style jsx>{`
        .home {
          --deep: #032f22;
          --green: #075438;
          --green2: #176b43;
          --pale: #e8f0e8;
          --gold: #d8b84f;
          --ink: #102f23;
          --muted: #68776e;
          min-height: 100vh;
          background: #f7f8f5;
          color: var(--ink);
          overflow: hidden;
          font-family: inherit;
        }

        .main-header {
          width: calc(100% - 48px);
          max-width: 1500px;
          min-height: 88px;
          margin: 7px auto 0;
          padding: 10px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
          color: white;
          background: linear-gradient(105deg, #032d20, #06452d);
          border: 1px solid #49745a;
          border-radius: 60px;
          box-shadow: 0 5px 18px #123b2518;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 15px;
          color: white;
          text-decoration: none;
          white-space: nowrap;
        }

        .atom {
          color: #e4d67b;
          font-size: 43px;
          line-height: 1;
        }

        .brand-divider {
          height: 40px;
          width: 2px;
          background: #d9e2d2;
          opacity: .8;
        }

        .brand strong {
          font-size: 24px;
          font-weight: 900;
        }

        .main-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .main-nav a {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 13px 17px;
          border-radius: 30px;
          color: #f3f4e9;
          text-decoration: none;
          font-size: 15px;
          font-weight: 800;
          white-space: nowrap;
        }

        .main-nav a span {
          font-size: 22px;
        }

        .main-nav a.active {
          background: #397b43;
          color: #fff8cf;
          box-shadow: inset 0 0 0 1px #a9c28b55;
        }

        .teacher-account {
          display: flex;
          align-items: center;
          gap: 10px;
          color: white;
          text-decoration: none;
          font-size: 17px;
          white-space: nowrap;
        }

        .account-icon {
          font-size: 25px;
        }

        .hero {
          max-width: 1500px;
          width: calc(100% - 48px);
          height: 360px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 0.92fr;
          background: #fbfcf9;
          overflow: hidden;
          position: relative;
          box-shadow: 0 8px 24px #1d3d2910;
        }

        .hero-copy {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 30px 25px 25px 40px;
          position: relative;
          z-index: 2;
        }

        .hero-title-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
        }

        .hero-title-row h1 {
          margin: 0;
          color: #082e20;
          font-size: clamp(38px, 4.5vw, 66px);
          font-weight: 1000;
          line-height: 1.3;
        }

        .fire {
          font-size: 57px;
        }

        .teacher-name {
          margin-top: 12px;
          padding: 7px 38px;
          min-width: 62%;
          color: #f2d66c;
          background: #06412c;
          border: 2px solid #d8b84f;
          border-radius: 40px;
          font-size: clamp(21px, 2.4vw, 34px);
          font-weight: 900;
        }

        .hero-motto {
          color: #123c2b;
          font-size: clamp(20px, 2.2vw, 29px);
          font-weight: 900;
          margin: 16px 0 12px;
        }

        .hero-bottom {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 7px 30px;
          color: #143b29;
          background: #e4eadc;
          border-radius: 50%;
          font-size: 19px;
          font-weight: 800;
        }

        .hero-bottom span {
          font-size: 25px;
        }

        .hero-photo {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #06442f, #0c6847);
          clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 18% 0);
        }

        .hero-photo::before,
        .hero-photo::after {
          content: "";
          position: absolute;
          z-index: 1;
          pointer-events: none;
          border: 2px solid #c8d9c24a;
          transform: rotate(35deg);
        }

        .hero-photo::before {
          width: 450px;
          height: 450px;
          left: -190px;
          top: -160px;
        }

        .hero-photo::after {
          width: 330px;
          height: 330px;
          left: -130px;
          bottom: -220px;
        }

        .hero-photo img {
          position: absolute;
          height: 100%;
          width: 100%;
          inset: 0;
          object-fit: cover;
          object-position: center 24%;
          z-index: 0;
        }

        .formula {
          position: absolute;
          top: 90px;
          left: 35px;
          z-index: 2;
          color: #e2eddf9c;
          font-size: 37px;
          font-style: italic;
          transform: rotate(-8deg);
        }

        .atom-decoration {
          position: absolute;
          top: 45px;
          right: 40px;
          color: #dcebdc70;
          font-size: 75px;
          z-index: 2;
        }

        .quick-cards {
          width: calc(100% - 100px);
          max-width: 1400px;
          margin: 20px auto 0;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .quick-card {
          min-height: 205px;
          padding: 14px 20px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          color: var(--ink);
          background: linear-gradient(145deg, #fff, #f1f3ef);
          border: 1px solid #d6dcd5;
          border-radius: 25px;
          box-shadow: 0 5px 12px #172d201a;
          text-decoration: none;
          transition: transform .2s, box-shadow .2s;
        }

        .quick-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 20px #172d2020;
        }

        .quick-card::after {
          content: "";
          position: absolute;
          width: 100px;
          height: 100px;
          left: -34px;
          bottom: -58px;
          background: #2d8650;
          transform: rotate(45deg);
          opacity: .75;
        }

        .quick-icon {
          font-size: 54px;
          line-height: 1.2;
          margin-bottom: 5px;
        }

        .trophy {
          filter: drop-shadow(0 3px 2px #c49a3540);
        }

        .clipboard {
          color: #07583b;
          font-size: 62px;
          font-weight: 900;
        }

        .pencil {
          font-size: 55px;
        }

        .quick-card strong {
          font-size: 23px;
          font-weight: 900;
        }

        .quick-card p {
          margin: 3px 0 8px;
          color: #334b3d;
          font-size: 16px;
        }

        .card-arrow {
          display: grid;
          place-items: center;
          width: 58px;
          height: 36px;
          color: white;
          background: #06452e;
          border-radius: 30px;
          font-size: 23px;
          line-height: 1;
        }

        .dashboard-preview {
          width: calc(100% - 100px);
          max-width: 1400px;
          min-height: 390px;
          margin: 22px auto 0;
          display: flex;
          direction: ltr;
          overflow: hidden;
          background: white;
          border: 2px solid #d8e0da;
          border-radius: 25px;
          box-shadow: 0 7px 18px #193b281a;
        }

        .dashboard-sidebar {
          width: 230px;
          flex: 0 0 230px;
          padding: 13px 10px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          color: white;
          background: linear-gradient(180deg, #06432d, #032b20);
          direction: rtl;
        }

        .sidebar-logo {
          display: grid;
          place-items: center;
          height: 62px;
          margin-bottom: 7px;
          color: #e6d97b;
          font-size: 43px;
        }

        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 41px;
          padding: 8px 13px;
          border-radius: 10px;
          color: #f2f5ed;
          text-decoration: none;
          font-size: 14px;
          font-weight: 800;
        }

        .sidebar-item span {
          font-size: 19px;
        }

        .sidebar-item.selected {
          background: #347943;
          color: white;
        }

        .dashboard-content {
          min-width: 0;
          flex: 1;
          direction: rtl;
          background: #fbfcff;
        }

        .dashboard-heading {
          height: 56px;
          padding: 0 23px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e2e5eb;
          background: #f8f9fc;
        }

        .dashboard-heading h2 {
          margin: 0;
          color: #102e47;
          font-size: 21px;
          font-weight: 900;
        }

        .dashboard-avatar {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #e8edf0;
          font-size: 23px;
          text-decoration: none;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
          padding: 12px 20px;
        }

        .stat-box {
          min-height: 78px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 15px;
          border-radius: 11px;
          border: 1px solid #e1e6ed;
        }

        .stat-box div {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-box strong {
          font-size: 13px;
        }

        .stat-box b {
          font-size: 24px;
          line-height: 1.1;
        }

        .stat-box > span {
          font-size: 31px;
        }

        .blue-stat {
          background: #e8f0fc;
          color: #204c7b;
        }

        .green-stat {
          background: #e5f3e9;
          color: #17634b;
        }

        .gold-stat {
          background: #fff0d8;
          color: #8a551b;
        }

        .dashboard-lower {
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          gap: 17px;
          padding: 0 20px 17px;
        }

        .chart-panel,
        .latest-panel {
          min-width: 0;
          min-height: 205px;
          background: white;
          border: 1px solid #e2e6eb;
          border-radius: 11px;
          overflow: hidden;
        }

        .panel-heading {
          min-height: 43px;
          padding: 10px 15px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e6e9ee;
          color: #18344b;
          font-size: 14px;
        }

        .panel-heading a,
        .panel-heading span {
          color: #738078;
          font-size: 11px;
          text-decoration: none;
        }

        .chart-area {
          height: 135px;
          margin: 10px 13px 0;
          display: flex;
          gap: 8px;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent 32px,
            #edf0f1 33px
          );
        }

        .chart-labels {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: #8b9690;
          font-size: 9px;
          padding: 0 0 4px;
        }

        .chart {
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .chart-caption {
          padding: 4px 15px 8px;
          display: flex;
          justify-content: space-between;
          color: #829087;
          font-size: 10px;
        }

        .latest-list {
          padding: 5px 12px;
        }

        .latest-exam {
          min-height: 51px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-bottom: 1px solid #edf0f2;
          color: #203a4b;
          text-decoration: none;
        }

        .latest-file {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #eaf1fc;
          color: #3471b2;
          font-size: 22px;
        }

        .latest-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
          flex: 1;
        }

        .latest-info strong {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 12px;
        }

        .latest-info small {
          color: #7b8981;
          font-size: 10px;
        }

        .published {
          padding: 5px 9px;
          color: #317448;
          background: #e6f3e8;
          border-radius: 15px;
          font-size: 10px;
          font-weight: 800;
        }

        .latest-empty {
          padding: 25px 12px;
          text-align: center;
          color: #89938d;
          font-size: 12px;
        }

        .dashboard-footer {
          padding: 8px 20px 13px;
          display: flex;
          justify-content: space-between;
          color: #859088;
          font-size: 11px;
        }

        .dashboard-footer a {
          color: #176340;
          font-weight: 800;
          text-decoration: none;
        }

        .exams-section {
          width: calc(100% - 100px);
          max-width: 1400px;
          margin: 55px auto 0;
        }

        .section-title {
          margin-bottom: 22px;
          text-align: center;
        }

        .section-title > span {
          color: #8b8b4d;
          font-size: 13px;
          font-weight: 900;
        }

        .section-title h2 {
          margin: 5px 0;
          color: #073b29;
          font-size: 30px;
          font-weight: 900;
        }

        .section-title p {
          margin: 0;
          color: var(--muted);
          font-size: 14px;
        }

        .exam-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .exam-card {
          padding: 22px;
          background: white;
          border: 1px solid #e2e9e1;
          border-radius: 18px;
          box-shadow: 0 5px 15px #153d300b;
        }

        .exam-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .exam-number {
          color: #b4c2b6;
          font-size: 22px;
          font-weight: 900;
        }

        .exam-grade {
          padding: 6px 12px;
          border-radius: 20px;
          background: #e9f2e9;
          color: #17603e;
          font-size: 12px;
          font-weight: 800;
        }

        .exam-symbol {
          width: 48px;
          height: 48px;
          margin-top: 17px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #f3f0dd;
          color: #987b2d;
          font-size: 25px;
        }

        .exam-card h3 {
          margin: 14px 0 7px;
          color: #073b29;
          font-size: 19px;
        }

        .exam-card p {
          min-height: 42px;
          margin: 0 0 16px;
          color: #6e7c73;
          font-size: 13px;
          line-height: 1.8;
        }

        .exam-button {
          display: block;
          padding: 11px 14px;
          border-radius: 10px;
          background: #075438;
          color: white;
          text-align: center;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
        }

        .empty-state {
          padding: 35px 20px;
          text-align: center;
          border: 1px dashed #ccd9cd;
          border-radius: 16px;
          background: white;
          color: #738078;
        }

        .empty-state h3 {
          color: #123d2c;
        }

        .support-section {
          width: calc(100% - 100px);
          max-width: 1400px;
          margin: 45px auto 0;
          padding: 24px 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          color: white;
          background: #063b29;
          border-radius: 18px;
        }

        .support-section h2 {
          margin: 0;
          font-size: 20px;
        }

        .support-section p {
          margin: 5px 0 0;
          color: #d0e0d3;
          font-size: 13px;
        }

        .support-numbers {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .support-numbers a {
          padding: 10px 14px;
          border: 1px solid #ffffff50;
          border-radius: 10px;
          color: white;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
        }

        .footer {
          padding: 30px 15px;
          text-align: center;
        }

        .footer strong {
          color: #073b29;
          font-size: 19px;
        }

        .footer p {
          margin: 7px 0 3px;
          color: #596c60;
          font-size: 13px;
          font-weight: 800;
        }

        .footer small {
          color: #89948b;
          font-size: 11px;
        }

        @media (max-width: 1050px) {
          .main-header {
            gap: 10px;
            padding: 10px 18px;
          }

          .brand strong {
            font-size: 18px;
          }

          .main-nav a {
            padding: 10px;
            font-size: 12px;
          }

          .teacher-account {
            font-size: 13px;
          }

          .dashboard-sidebar {
            width: 190px;
            flex-basis: 190px;
          }

          .quick-cards,
          .dashboard-preview,
          .exams-section,
          .support-section {
            width: calc(100% - 50px);
          }
        }

        @media (max-width: 760px) {
          .main-header {
            width: calc(100% - 20px);
            min-height: auto;
            margin-top: 6px;
            padding: 13px;
            border-radius: 22px;
            flex-wrap: wrap;
            justify-content: space-between;
          }

          .brand {
            gap: 8px;
          }

          .atom {
            font-size: 31px;
          }

          .brand-divider {
            height: 29px;
          }

          .brand strong {
            font-size: 15px;
          }

          .teacher-account {
            font-size: 11px;
          }

          .account-icon {
            font-size: 19px;
          }

          .main-nav {
            order: 3;
            width: 100%;
            justify-content: space-around;
            border-top: 1px solid #ffffff25;
            padding-top: 8px;
            gap: 2px;
          }

          .main-nav a {
            gap: 4px;
            padding: 7px 5px;
            font-size: 10px;
          }

          .main-nav a span {
            font-size: 15px;
          }

          .hero {
            width: calc(100% - 20px);
            height: auto;
            min-height: 0;
            grid-template-columns: 1fr;
          }

          .hero-photo {
            grid-row: 1;
            height: 260px;
            clip-path: none;
          }

          .hero-photo img {
            object-position: center 22%;
          }

          .hero-copy {
            padding: 25px 12px 28px;
          }

          .hero-title-row h1 {
            font-size: 34px;
          }

          .fire {
            font-size: 36px;
          }

          .teacher-name {
            min-width: 85%;
            padding: 7px 12px;
            font-size: 21px;
          }

          .hero-motto {
            font-size: 19px;
          }

          .hero-bottom {
            font-size: 14px;
          }

          .formula {
            top: 20px;
            left: 20px;
            font-size: 25px;
          }

          .atom-decoration {
            top: 15px;
            right: 18px;
            font-size: 48px;
          }

          .quick-cards {
            width: calc(100% - 24px);
            grid-template-columns: 1fr;
            gap: 12px;
            margin-top: 14px;
          }

          .quick-card {
            min-height: 165px;
          }

          .quick-icon {
            font-size: 43px;
          }

          .quick-card strong {
            font-size: 20px;
          }

          .quick-card p {
            font-size: 14px;
          }

          .dashboard-preview {
            width: calc(100% - 24px);
            margin-top: 16px;
            flex-direction: column;
            min-height: 0;
          }

          .dashboard-sidebar {
            width: 100%;
            flex-basis: auto;
            padding: 8px;
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 5px;
          }

          .sidebar-logo {
            display: none;
          }

          .sidebar-item {
            justify-content: center;
            min-height: 37px;
            padding: 6px 4px;
            gap: 5px;
            font-size: 10px;
          }

          .sidebar-item span {
            font-size: 14px;
          }

          .dashboard-heading {
            height: 48px;
            padding: 0 12px;
          }

          .dashboard-heading h2 {
            font-size: 17px;
          }

          .dashboard-avatar {
            width: 32px;
            height: 32px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
            gap: 7px;
            padding: 10px;
          }

          .stat-box {
            min-height: 60px;
          }

          .stat-box strong {
            font-size: 12px;
          }

          .stat-box b {
            font-size: 20px;
          }

          .dashboard-lower {
            grid-template-columns: 1fr;
            padding: 0 10px 10px;
            gap: 10px;
          }

          .dashboard-footer {
            padding: 8px 12px 12px;
            font-size: 9px;
          }

          .exams-section {
            width: calc(100% - 28px);
            margin-top: 38px;
          }

          .section-title h2 {
            font-size: 25px;
          }

          .section-title p {
            font-size: 12px;
          }

          .exam-grid {
            grid-template-columns: 1fr;
          }

          .support-section {
            width: calc(100% - 24px);
            padding: 20px;
            align-items: flex-start;
            flex-direction: column;
          }

          .support-numbers {
            width: 100%;
          }

          .support-numbers a {
            flex: 1;
            text-align: center;
            font-size: 11px;
          }
        }
      `}</style>
    </main>
  );
}
