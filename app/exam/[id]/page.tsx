"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import type { Exam, StudentInfo } from "@/lib/types";

type ExtendedStudentInfo = StudentInfo & {
  groupTime: string;
};

export default function ExamPage() {
  const { id } = useParams<{ id: string }>();

  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);

  const [student, setStudent] = useState<ExtendedStudentInfo>({
    name: "",
    email: "",
    phone: "",
    parentPhone: "",
    governorate: "",
    studentType: "سنتر",
    centerName: "",
    groupTime: "",
  });

  const [answers, setAnswers] = useState<
    Record<string, number[] | string>
  >({});

  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getDoc(doc(db, "exams", id))
      .then((s) => {
        if (s.exists()) {
          setExam({ id: s.id, ...s.data() } as Exam);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("تعذر تحميل الامتحان");
        setLoading(false);
      });
  }, [id]);

  const update = (
    key: keyof ExtendedStudentInfo,
    value: string
  ) => {
    setStudent((p) => ({ ...p, [key]: value }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (submitting || !exam) return;

    setError("");

    if (
      !student.name.trim() ||
      !student.email.trim() ||
      !student.phone.trim() ||
      !student.parentPhone.trim() ||
      !student.governorate.trim() ||
      (student.studentType === "سنتر" &&
        (!student.centerName.trim() ||
          !student.groupTime.trim()))
    ) {
      setError("من فضلك أكمل بيانات التسجيل.");
      return;
    }

    setSubmitting(true);

    try {
      const credential = auth.currentUser
        ? null
        : await signInAnonymously(auth);

      const uid = auth.currentUser?.uid || credential?.user.uid;

      const grading = exam.questions.map((q) => {
        const a = answers[q.id];

        if (q.type === "essay") {
          return {
            questionId: q.id,
            answer: String(a || ""),
            earned: 0,
          };
        }

        const chosen = Array.isArray(a) ? a : [];
        const correct = q.correctAnswers || [];

        const ok =
          chosen.length === correct.length &&
          correct.every((n) => chosen.includes(n));

        return {
          questionId: q.id,
          answer: chosen,
          earned: ok ? q.points : 0,
        };
      });

      const totalAuto = grading.reduce(
        (s, a) => s + a.earned,
        0
      );

      await addDoc(collection(db, "submissions"), {
        examId: id,
        examTitle: exam.title,
        student: {
          ...student,
          centerName:
            student.studentType === "سنتر"
              ? student.centerName.trim()
              : "",
          groupTime:
            student.studentType === "سنتر"
              ? student.groupTime.trim()
              : "",
        },
        answers: grading,
        uid,
        totalAuto,
        essayTotal: 0,
        total: totalAuto,
        released: false,
        createdAt: serverTimestamp(),
      });

      setDone(true);
    } catch (err) {
      console.error(err);
      setError("لم نتمكن من تسليم الامتحان. حاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="container section">
        جارٍ تحميل الامتحان...
      </main>
    );
  }

  if (done) {
    return (
      <main className="container section center">
        <div className="card">
          <h1>تم تسليم الامتحان بنجاح</h1>
          <p>
            شكرًا لمشاركتك. سيتم إعلان النتيجة بعد مراجعة
            الإجابات.
          </p>
          <Link className="btn" href="/">
            العودة للرئيسية
          </Link>
        </div>
      </main>
    );
  }

  if (!exam) {
    return (
      <main className="container section">
        <p className="error">
          {error || "الامتحان غير موجود."}
        </p>
        <Link href="/">الرئيسية</Link>
      </main>
    );
  }

  return (
    <main className="container section">
      <Link href="/">← الرئيسية</Link>

      <h1>{exam.title}</h1>
      <p className="muted">{exam.description}</p>

      <form className="form" onSubmit={submit}>
        <div className="card">
          <h2>بيانات الطالب</h2>

          {(
            [
              ["name", "اسم الطالب"],
              ["email", "البريد الإلكتروني"],
              ["phone", "رقم هاتف الطالب"],
              ["parentPhone", "رقم هاتف ولي الأمر"],
              ["governorate", "المحافظة"],
            ] as const
          ).map(([k, l]) => (
            <div className="field" key={k}>
              <label>{l}</label>
              <input
                required
                type={k === "email" ? "email" : "text"}
                value={student[k]}
                onChange={(e) => update(k, e.target.value)}
              />
            </div>
          ))}

          <div className="field">
            <label>نوع الطالب</label>
            <select
              value={student.studentType}
              onChange={(e) =>
                update("studentType", e.target.value)
              }
            >
              <option>سنتر</option>
              <option>أونلاين</option>
            </select>
          </div>

          {student.studentType === "سنتر" && (
            <>
              <div className="field">
                <label>اسم السنتر</label>
                <input
                  required
                  value={student.centerName}
                  onChange={(e) =>
                    update("centerName", e.target.value)
                  }
                />
              </div>

              <div className="field">
                <label>ميعاد المجموعة</label>
                <input
                  required
                  type="text"
                  placeholder="مثال: السبت الساعة 4 مساءً"
                  value={student.groupTime}
                  onChange={(e) =>
                    update("groupTime", e.target.value)
                  }
                />
              </div>
            </>
          )}
        </div>

        <h2>أسئلة الامتحان</h2>

        {exam.questions.map((q, i) => (
          <div className="question" key={q.id}>
            <h3>
              {i + 1}. {q.text}
            </h3>

            <p className="muted">الدرجة: {q.points}</p>

            {q.type === "essay" ? (
              <textarea
                required
                value={String(answers[q.id] || "")}
                onChange={(e) =>
                  setAnswers((p) => ({
                    ...p,
                    [q.id]: e.target.value,
                  }))
                }
              />
            ) : (
              <>
                <p className="small muted">
                  اختر إجابة واحدة
                </p>

                {(q.options || []).map((o, n) => (
                  <label className="option" key={n}>
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      required
                      checked={
                        Array.isArray(answers[q.id]) &&
                        (answers[q.id] as number[]).includes(n)
                      }
                      onChange={() =>
                        setAnswers((p) => ({
                          ...p,
                          [q.id]: [n],
                        }))
                      }
                    />
                    {o}
                  </label>
                ))}
              </>
            )}
          </div>
        ))}

        {error && <p className="error">{error}</p>}

        <button
          className="btn"
          type="submit"
          disabled={submitting}
        >
          {submitting ? "جارٍ التسليم..." : "تسليم الامتحان"}
        </button>
      </form>
    </main>
  );
}
