
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

type Answer = {
  questionId: string;
  answer: number[] | string;
  earned: number;
};

type Submission = {
  id: string;
  student: {
    name: string;
    email: string;
    phone: string;
    parentPhone: string;
  };
  examTitle: string;
  answers: Answer[];
  total: number;
  released: boolean;
  showInLeaderboard?: boolean;
};

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [subs, setSubs] = useState<Submission[]>([]);
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState("الثالث الثانوي");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState("[]");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAdmin(false);

      if (!currentUser) {
        setChecking(false);
        return;
      }

      try {
        const userDoc = await getDoc(
          doc(db, "users", currentUser.uid)
        );

        const isAdmin =
          userDoc.exists() &&
          userDoc.data().role === "admin";

        setAdmin(isAdmin);

        if (isAdmin) {
          await loadSubmissions();
        } else {
          setError(
            "تم تسجيل الدخول، لكن هذا الحساب ليس لديه صلاحية الإدارة. راجع users في Firestore."
          );
        }
      } catch (err: any) {
        console.error("Admin verification error:", err);
        setError(
          "تعذر التحقق من صلاحيات الإدارة. راجع قواعد Firestore واتصال Firebase."
        );
      } finally {
        setChecking(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function loadSubmissions() {
    try {
      const snapshot = await getDocs(
        query(
          collection(db, "submissions"),
          orderBy("createdAt", "desc")
        )
      );

      setSubs(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        } as Submission))
      );
    } catch (err) {
      console.error("Loading submissions error:", err);
      setError("تعذر تحميل تسليمات الطلاب. راجع قواعد Firestore.");
    }
  }

  async function login(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
    } catch (err: any) {
      console.error("Login error:", err.code, err.message);

      const messages: Record<string, string> = {
        "auth/invalid-credential":
          "الإيميل أو كلمة المرور غير صحيحة.",
        "auth/user-not-found":
          "الحساب غير موجود في Firebase Authentication.",
        "auth/wrong-password":
          "كلمة المرور غير صحيحة.",
        "auth/invalid-email":
          "صيغة البريد الإلكتروني غير صحيحة.",
        "auth/user-disabled":
          "هذا الحساب موقوف في Firebase.",
        "auth/too-many-requests":
          "محاولات تسجيل الدخول كثيرة. حاول لاحقًا.",
        "auth/network-request-failed":
          "تعذر الاتصال بالإنترنت.",
        "auth/operation-not-allowed":
          "تسجيل الدخول بالبريد وكلمة المرور غير مفعّل في Firebase."
      };

      setError(
        messages[err.code] ||
        `حدث خطأ: ${err.code || err.message}`
      );
    } finally {
      setBusy(false);
    }
  }

  async function createExam(e: FormEvent) {
    e.preventDefault();
    setError("");

    try {
      const parsed = JSON.parse(questions);

      if (!Array.isArray(parsed)) {
        throw new Error("Questions must be an array");
      }

      await addDoc(collection(db, "exams"), {
        title,
        grade,
        description,
        questions: parsed,
        published: true,
        createdAt: new Date(),
      });

      setTitle("");
      setDescription("");
      setQuestions("[]");

      alert("تم إنشاء الامتحان ونشره بنجاح.");
    } catch (err) {
      console.error("Create exam error:", err);
      setError(
        "تأكد من كتابة الأسئلة بصيغة JSON صحيحة."
      );
    }
  }

  async function saveSub(
    submission: Submission,
    released: boolean
  ) {
    try {
      await updateDoc(
        doc(db, "submissions", submission.id),
        {
          answers: submission.answers,
          total: Number(submission.total || 0),
          released,
          showInLeaderboard: !!submission.showInLeaderboard,
        }
      );

      await loadSubmissions();

      alert(
        released
          ? "تم حفظ الدرجات ونشر النتيجة."
          : "تم حفظ الدرجات."
      );
    } catch (err) {
      console.error("Save submission error:", err);
      setError("تعذر حفظ الدرجات. راجع صلاحيات Firestore.");
    }
  }

  async function logout() {
    await signOut(auth);
    setSubs([]);
    setError("");
  }

  if (checking) {
    return (
      <main className="container section center">
        <p>جارٍ التحقق من الحساب...</p>
      </main>
    );
  }

  if (!user || !admin) {
    return (
      <main className="container section">
        <a href="/">← الرئيسية</a>

        <div
          className="card"
          style={{ maxWidth: 500, margin: "30px auto" }}
        >
          <h1>دخول الإدارة</h1>

          <p className="muted">
            حساب الإدارة المصرح به فقط.
          </p>

          {!user && (
            <form className="form" onSubmit={login}>
              <div className="field">
                <label>البريد الإلكتروني</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                />
              </div>

              <div className="field">
                <label>كلمة المرور</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <button className="btn" disabled={busy}>
                {busy ? "جارٍ تسجيل الدخول..." : "دخول"}
              </button>
            </form>
          )}

          {error && (
            <p className="error" style={{ marginTop: 15 }}>
              {error}
            </p>
          )}

          {user && (
            <button
              className="btn red"
              onClick={logout}
              style={{ marginTop: 12 }}
            >
              تسجيل الخروج
            </button>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="container section">
      <div className="topbar">
        <div>
          <h1>لوحة الإدارة</h1>
          <p className="muted">{user.email}</p>
        </div>

        <button className="btn red" onClick={logout}>
          تسجيل الخروج
        </button>
      </div>

      {error && (
        <p className="error">{error}</p>
      )}

      <div className="card">
        <h2>إنشاء امتحان</h2>

        <form className="form" onSubmit={createExam}>
          <div className="field">
            <label>اسم الامتحان</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field">
            <label>الصف</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            >
              <option>الثاني الثانوي</option>
              <option>الثالث الثانوي</option>
            </select>
          </div>

          <div className="field">
            <label>وصف الامتحان</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="field">
            <label>الأسئلة (JSON)</label>
            <textarea
              rows={10}
              value={questions}
              onChange={(e) => setQuestions(e.target.value)}
            />

            <small>
              مثال:
              [{"{"}"id":"q1","text":"نص السؤال","type":"mcq","options":["أ","ب"],"correctAnswers":[0],"maxSelections":1,"points":2{"}"}]
            </small>
          </div>

          <button className="btn">
            نشر الامتحان
          </button>
        </form>
      </div>

      <section className="section">
        <div className="topbar">
          <h2>تسليمات الطلاب ({subs.length})</h2>

          <button className="btn" onClick={loadSubmissions}>
            تحديث التسليمات
          </button>
        </div>

        {subs.length === 0 ? (
          <div className="card center">
            لا توجد تسليمات حتى الآن.
          </div>
        ) : (
          subs.map((submission) => (
            <SubmissionCard
              key={submission.id}
              item={submission}
              onSave={saveSub}
            />
          ))
        )}
      </section>
    </main>
  );
}

function SubmissionCard({
  item,
  onSave,
}: {
  item: Submission;
  onSave: (s: Submission, released: boolean) => void;
}) {
  const [s, setS] = useState(item);

  useEffect(() => {
    setS(item);
  }, [item]);

  function changeGrade(index: number, value: number) {
    setS((previous) => {
      const answers = [...previous.answers];
      const oldGrade = Number(answers[index]?.earned || 0);

      answers[index] = {
        ...answers[index],
        earned: value,
      };

      return {
        ...previous,
        answers,
        total: Number(previous.total || 0) - oldGrade + value,
      };
    });
  }

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="topbar">
        <div>
          <h3>{s.student?.name || "طالب"}</h3>

          <p className="muted">
            {s.examTitle} — {s.student?.email} — {s.student?.phone}
          </p>

          <p className="muted">
            هاتف ولي الأمر: {s.student?.parentPhone || "غير مسجل"}
          </p>
        </div>

        <span className="badge">
          {s.released ? "تم نشر النتيجة" : "لم تنشر"}
        </span>
      </div>

      {s.answers?.map((answer, index) => (
        <div className="question" key={answer.questionId}>
          <b>إجابة {index + 1}:</b>{" "}

          {Array.isArray(answer.answer)
            ? answer.answer.join(", ")
            : answer.answer}

          <div className="field">
            <label>درجة السؤال</label>

            <input
              type="number"
              min="0"
              value={answer.earned ?? 0}
              onChange={(e) =>
                changeGrade(index, Number(e.target.value))
              }
            />
          </div>
        </div>
      ))}

      <p>
        المجموع: <b>{s.total}</b>
      </p>

      <label className="option">
        <input
          type="checkbox"
          checked={!!s.showInLeaderboard}
          onChange={(e) =>
            setS((previous) => ({
              ...previous,
              showInLeaderboard: e.target.checked,
            }))
          }
        />

        إظهار الطالب في أوائل الطلبة
      </label>

      <div className="actions">
        <button
          className="btn"
          onClick={() => onSave(s, false)}
        >
          حفظ الدرجات
        </button>

        <button
          className="btn olive"
          onClick={() => onSave(s, true)}
        >
          حفظ ونشر النتيجة
        </button>
      </div>
    </div>
  );
}
