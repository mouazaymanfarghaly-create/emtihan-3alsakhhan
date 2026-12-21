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
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

type Answer = {
  questionId: string;
  answer: number[] | string;
  earned: number;
};

type ExamQuestion = {
  id: string;
  text: string;
  type: "mcq" | "essay";
  options?: string[];
  correctAnswers?: number[];
  maxSelections?: number;
  points: number;
};

type ExamRecord = {
  id: string;
  title: string;
  grade?: string;
  description?: string;
  questions: ExamQuestion[];
  published?: boolean;
};

type Submission = {
  id: string;
  examId?: string;
  student: {
    name: string;
    email: string;
    phone: string;
    parentPhone: string;
    governorate?: string;
    studentType?: string;
    centerName?: string;
    groupTime?: string;
  };
  examTitle: string;
  answers: Answer[];
  total: number;
  released: boolean;
  showInLeaderboard?: boolean;
  examSnapshot?: {
    title: string;
    questions: ExamQuestion[];
  };
};

const emptyOptions = ["", "", "", ""];

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [subs, setSubs] = useState<Submission[]>([]);
  const [exams, setExams] = useState<ExamRecord[]>([]);

  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState("الثالث الثانوي");
  const [description, setDescription] = useState("");

  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] =
    useState<"mcq" | "essay">("mcq");

  const [options, setOptions] = useState<string[]>(emptyOptions);
  const [correctOption, setCorrectOption] = useState(0);
  const [points, setPoints] = useState(2);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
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
            await Promise.all([
              loadSubmissions(),
              loadExams(),
            ]);
          } else {
            setError(
              "تم تسجيل الدخول، لكن هذا الحساب ليس لديه صلاحية الإدارة."
            );
          }
        } catch (err) {
          console.error(err);
          setError("تعذر التحقق من صلاحيات الإدارة.");
        } finally {
          setChecking(false);
        }
      }
    );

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
      console.error(err);
      setError("تعذر تحميل تسليمات الطلاب.");
    }
  }

  async function loadExams() {
    try {
      const snapshot = await getDocs(
        collection(db, "exams")
      );

      setExams(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        } as ExamRecord))
      );
    } catch (err) {
      console.error(err);
      setError("تعذر تحميل قائمة الامتحانات.");
    }
  }

  async function refreshAll() {
    await Promise.all([
      loadSubmissions(),
      loadExams(),
    ]);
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
      const messages: Record<string, string> = {
        "auth/invalid-credential":
          "الإيميل أو كلمة المرور غير صحيحة.",
        "auth/user-not-found":
          "الحساب غير موجود.",
        "auth/wrong-password":
          "كلمة المرور غير صحيحة.",
        "auth/invalid-email":
          "صيغة البريد الإلكتروني غير صحيحة.",
        "auth/user-disabled":
          "هذا الحساب موقوف.",
        "auth/too-many-requests":
          "محاولات تسجيل الدخول كثيرة. حاول لاحقًا.",
        "auth/network-request-failed":
          "تعذر الاتصال بالإنترنت.",
      };

      setError(
        messages[err.code] ||
        "حدث خطأ أثناء تسجيل الدخول."
      );
    } finally {
      setBusy(false);
    }
  }

  function resetQuestionForm() {
    setQuestionText("");
    setQuestionType("mcq");
    setOptions([...emptyOptions]);
    setCorrectOption(0);
    setPoints(2);
    setEditingId(null);
  }

  function addOption() {
    if (options.length >= 6) return;

    setOptions((previous) => [
      ...previous,
      "",
    ]);
  }

  function removeOption(index: number) {
    if (options.length <= 2) return;

    setOptions((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setCorrectOption((previous) => {
      if (previous === index) return 0;
      if (previous > index) return previous - 1;
      return previous;
    });
  }

  function updateOption(index: number, value: string) {
    setOptions((previous) =>
      previous.map((option, i) =>
        i === index ? value : option
      )
    );
  }

  function saveQuestion() {
    setError("");

    if (!questionText.trim()) {
      setError("اكتب نص السؤال أولًا.");
      return;
    }

    if (!Number.isFinite(points) || points <= 0) {
      setError("درجة السؤال يجب أن تكون أكبر من صفر.");
      return;
    }

    let newQuestion: ExamQuestion;

    if (questionType === "mcq") {
      const cleanOptions = options.map(
        (option) => option.trim()
      );

      if (
        cleanOptions.length < 2 ||
        cleanOptions.some((option) => !option)
      ) {
        setError("اكتب الاختيارات كلها.");
        return;
      }

      newQuestion = {
        id:
          editingId ||
          `q_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2, 8)}`,
        text: questionText.trim(),
        type: "mcq",
        options: cleanOptions,
        correctAnswers: [correctOption],
        maxSelections: 1,
        points,
      };
    } else {
      newQuestion = {
        id:
          editingId ||
          `q_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2, 8)}`,
        text: questionText.trim(),
        type: "essay",
        points,
      };
    }

    if (editingId) {
      setQuestions((previous) =>
        previous.map((q) =>
          q.id === editingId ? newQuestion : q
        )
      );
    } else {
      setQuestions((previous) => [
        ...previous,
        newQuestion,
      ]);
    }

    resetQuestionForm();
  }

  function editQuestion(question: ExamQuestion) {
    setEditingId(question.id);
    setQuestionText(question.text);
    setQuestionType(question.type);
    setPoints(question.points);

    if (question.type === "mcq") {
      setOptions(
        question.options?.length
          ? [...question.options]
          : [...emptyOptions]
      );

      setCorrectOption(
        question.correctAnswers?.[0] ?? 0
      );
    } else {
      setOptions([...emptyOptions]);
      setCorrectOption(0);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function deleteQuestion(id: string) {
    if (!window.confirm("هل تريد حذف هذا السؤال؟")) {
      return;
    }

    setQuestions((previous) =>
      previous.filter((q) => q.id !== id)
    );

    if (editingId === id) {
      resetQuestionForm();
    }
  }

  async function createExam(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("اكتب اسم الامتحان.");
      return;
    }

    if (questions.length === 0) {
      setError("أضف سؤالًا واحدًا على الأقل.");
      return;
    }

    setBusy(true);

    try {
      await addDoc(collection(db, "exams"), {
        title: title.trim(),
        grade,
        description: description.trim(),
        questions,
        published: true,
        createdAt: new Date(),
      });

      setTitle("");
      setDescription("");
      setGrade("الثالث الثانوي");
      setQuestions([]);
      resetQuestionForm();

      await loadExams();

      alert("تم إنشاء الامتحان ونشره بنجاح.");
    } catch (err) {
      console.error(err);
      setError("تعذر إنشاء الامتحان.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteExam(exam: ExamRecord) {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف امتحان "${exam.title}"؟\n\nستظل نتائج الطلاب محفوظة.`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");

    try {
      const relatedSubs = await getDocs(
        query(
          collection(db, "submissions"),
          where("examId", "==", exam.id)
        )
      );

      for (const submissionDoc of relatedSubs.docs) {
        await updateDoc(submissionDoc.ref, {
          examSnapshot: {
            title: exam.title,
            questions: exam.questions || [],
          },
        });
      }

      await deleteDoc(doc(db, "exams", exam.id));

      setExams((previous) =>
        previous.filter((item) => item.id !== exam.id)
      );

      await loadSubmissions();

      alert("تم حذف الامتحان مع الاحتفاظ بنتائج الطلاب.");
    } catch (err) {
      console.error(err);
      setError("تعذر حذف الامتحان.");
    } finally {
      setBusy(false);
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
          showInLeaderboard:
            !!submission.showInLeaderboard,
        }
      );

      await loadSubmissions();

      alert(
        released
          ? "تم حفظ الدرجات ونشر النتيجة."
          : "تم حفظ الدرجات."
      );
    } catch (err) {
      console.error(err);
      setError("تعذر حفظ الدرجات.");
    }
  }

  async function logout() {
    await signOut(auth);
    setSubs([]);
    setExams([]);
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

          {error && <p className="error">{error}</p>}

          {user && (
            <button className="btn red" onClick={logout}>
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

      {error && <p className="error">{error}</p>}

      <section className="card" style={{ marginBottom: 25 }}>
        <div className="topbar">
          <div>
            <h2>إدارة الامتحانات</h2>
            <p className="muted">
              الامتحانات المنشورة على الموقع.
            </p>
          </div>

          <button
            className="btn"
            onClick={loadExams}
            disabled={busy}
          >
            تحديث
          </button>
        </div>

        {exams.length === 0 ? (
          <p className="muted">
            لا توجد امتحانات منشورة حاليًا.
          </p>
        ) : (
          exams.map((exam) => (
            <div
              className="question"
              key={exam.id}
              style={{ marginBottom: 12 }}
            >
              <div className="topbar">
                <div>
                  <b>{exam.title}</b>

                  <p className="muted">
                    {exam.grade || "الصف غير محدد"} —{" "}
                    {exam.questions?.length || 0} سؤال
                  </p>
                </div>

                <span className="badge">
                  {exam.published === false
                    ? "غير منشور"
                    : "منشور"}
                </span>
              </div>

              <button
                type="button"
                className="btn red"
                disabled={busy}
                onClick={() => deleteExam(exam)}
              >
                حذف الامتحان
              </button>
            </div>
          ))
        )}
      </section>

      <div className="card">
        <h2>إنشاء امتحان جديد</h2>

        <form className="form" onSubmit={createExam}>
          <div className="field">
            <label>اسم الامتحان</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: امتحان الفصل الأول"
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
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="وصف مختصر للامتحان"
            />
          </div>

          <hr />

          <h3>
            {editingId ? "تعديل السؤال" : "إضافة سؤال"}
          </h3>

          <div className="field">
            <label>نص السؤال</label>
            <textarea
              rows={3}
              value={questionText}
              onChange={(e) =>
                setQuestionText(e.target.value)
              }
              placeholder="اكتب السؤال هنا..."
            />
          </div>

          <div className="field">
            <label>نوع السؤال</label>

            <select
              value={questionType}
              onChange={(e) =>
                setQuestionType(
                  e.target.value as "mcq" | "essay"
                )
              }
            >
              <option value="mcq">
                اختيار من متعدد
              </option>
              <option value="essay">
                سؤال مقالي
              </option>
            </select>
          </div>

          {questionType === "mcq" && (
            <div className="field">
              <label>
                الاختيارات — حدد الإجابة الصحيحة الواحدة
              </label>

              {options.map((option, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 10,
                  }}
                >
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctOption === index}
                    onChange={() => setCorrectOption(index)}
                  />

                  <input
                    value={option}
                    onChange={(e) =>
                      updateOption(index, e.target.value)
                    }
                    placeholder={`الاختيار ${index + 1}`}
                    style={{ flex: 1 }}
                  />

                  <button
                    type="button"
                    className="btn red"
                    disabled={options.length <= 2}
                    onClick={() => removeOption(index)}
                  >
                    حذف
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="btn"
                disabled={options.length >= 6}
                onClick={addOption}
              >
                + إضافة اختيار
              </button>

              <small className="muted">
                الدائرة بجوار الاختيار تحدد الإجابة الصحيحة.
              </small>
            </div>
          )}

          {questionType === "essay" && (
            <p className="muted">
              السؤال المقالي سيتم تصحيحه يدويًا.
            </p>
          )}

          <div className="field">
            <label>درجة السؤال</label>
            <input
              type="number"
              min="1"
              step="1"
              value={points}
              onChange={(e) =>
                setPoints(Number(e.target.value))
              }
            />
          </div>

          <button
            type="button"
            className="btn"
            onClick={saveQuestion}
          >
            {editingId
              ? "حفظ تعديل السؤال"
              : "+ إضافة السؤال للامتحان"}
          </button>

          {editingId && (
            <button
              type="button"
              className="btn red"
              onClick={resetQuestionForm}
            >
              إلغاء التعديل
            </button>
          )}

          <hr />

          <h3>أسئلة الامتحان ({questions.length})</h3>

          {questions.length === 0 ? (
            <p className="muted">
              لم تتم إضافة أسئلة بعد.
            </p>
          ) : (
            questions.map((question, index) => (
              <div
                className="question"
                key={question.id}
                style={{ marginBottom: 12 }}
              >
                <div className="topbar">
                  <b>السؤال {index + 1}</b>

                  <span className="badge">
                    {question.type === "mcq"
                      ? "اختيار من متعدد"
                      : "مقالي"}
                  </span>
                </div>

                <p>{question.text}</p>

                {question.type === "mcq" &&
                  question.options?.map(
                    (option, optionIndex) => (
                      <p key={optionIndex}>
                        {optionIndex ===
                        question.correctAnswers?.[0]
                          ? "✓ "
                          : "○ "}
                        {option}
                      </p>
                    )
                  )}

                <p className="muted">
                  الدرجة: {question.points}
                </p>

                <div className="actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => editQuestion(question)}
                  >
                    تعديل
                  </button>

                  <button
                    type="button"
                    className="btn red"
                    onClick={() => deleteQuestion(question.id)}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))
          )}

          <button
            className="btn olive"
            type="submit"
            disabled={busy || questions.length === 0}
          >
            {busy ? "جارٍ نشر الامتحان..." : "نشر الامتحان"}
          </button>
        </form>
      </div>

      <section className="section">
        <div className="topbar">
          <h2>تسليمات الطلاب ({subs.length})</h2>

          <button className="btn" onClick={refreshAll}>
            تحديث البيانات
          </button>
        </div>

        {subs.length === 0 ? (
          <div className="card center">
            لا توجد تسليمات حتى الآن.
          </div>
        ) : (
          subs.map((submission) => {
            const liveExam = exams.find(
              (exam) => exam.id === submission.examId
            );

            const examQuestions =
              submission.examSnapshot?.questions ||
              liveExam?.questions ||
              [];

            return (
              <SubmissionCard
                key={submission.id}
                item={submission}
                examQuestions={examQuestions}
                onSave={saveSub}
              />
            );
          })
        )}
      </section>
    </main>
  );
}

function SubmissionCard({
  item,
  examQuestions,
  onSave,
}: {
  item: Submission;
  examQuestions: ExamQuestion[];
  onSave: (s: Submission, released: boolean) => void;
}) {
  const [s, setS] = useState(item);

  useEffect(() => {
    setS(item);
  }, [item]);

  function changeGrade(index: number, value: number) {
    const question = examQuestions.find(
      (q) => q.id === s.answers[index]?.questionId
    );

    const safeValue = Math.max(
      0,
      Math.min(
        Number.isFinite(value) ? value : 0,
        question?.points ?? value
      )
    );

    setS((previous) => {
      const answers = [...previous.answers];
      const oldGrade = Number(
        answers[index]?.earned || 0
      );

      answers[index] = {
        ...answers[index],
        earned: safeValue,
      };

      return {
        ...previous,
        answers,
        total:
          Number(previous.total || 0) -
          oldGrade +
          safeValue,
      };
    });
  }

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="topbar">
        <div>
          <h3>{s.student?.name || "طالب"}</h3>

          <p className="muted">
            {s.examTitle} — {s.student?.email}
          </p>

          <p className="muted">
            هاتف الطالب: {s.student?.phone}
          </p>

          <p className="muted">
            هاتف ولي الأمر:{" "}
            {s.student?.parentPhone || "غير مسجل"}
          </p>

          {s.student?.governorate && (
            <p className="muted">
              المحافظة: {s.student.governorate}
            </p>
          )}

          {s.student?.studentType && (
            <p className="muted">
              نوع الطالب: {s.student.studentType}
            </p>
          )}

          {s.student?.centerName && (
            <p className="muted">
              اسم السنتر: {s.student.centerName}
            </p>
          )}

          {s.student?.groupTime && (
            <p className="muted">
              ميعاد المجموعة: {s.student.groupTime}
            </p>
          )}
        </div>

        <span className="badge">
          {s.released
            ? "تم نشر النتيجة"
            : "لم تنشر"}
        </span>
      </div>

      <hr />

      <h3>إجابات الطالب</h3>

      {s.answers?.map((answer, index) => {
        const question = examQuestions.find(
          (q) => q.id === answer.questionId
        );

        const isMCQ = question?.type === "mcq";

        const selectedIndexes = Array.isArray(answer.answer)
          ? answer.answer
          : [];

        const correctIndexes =
          question?.correctAnswers || [];

        const isCorrect =
          isMCQ &&
          selectedIndexes.length === correctIndexes.length &&
          correctIndexes.every((correct) =>
            selectedIndexes.includes(correct)
          );

        return (
          <div className="question" key={answer.questionId}>
            <b>
              السؤال {index + 1}
              {question ? `: ${question.text}` : ""}
            </b>

            {isMCQ && question ? (
              <div style={{ marginTop: 12 }}>
                <p>
                  <b>اختيار الطالب:</b>
                </p>

                {selectedIndexes.length === 0 ? (
                  <p className="muted">
                    لم يختر الطالب إجابة.
                  </p>
                ) : (
                  selectedIndexes.map((selectedIndex) => (
                    <p key={selectedIndex}>
                      <span
                        style={{
                          color: isCorrect
                            ? "green"
                            : "crimson",
                          fontWeight: "bold",
                        }}
                      >
                        {isCorrect ? "✓ " : "✗ "}
                      </span>

                      {question.options?.[selectedIndex] ??
                        `اختيار رقم ${selectedIndex + 1}`}
                    </p>
                  ))
                )}

                <p>
                  <b>الإجابة الصحيحة:</b>
                </p>

                {correctIndexes.map((correctIndex) => (
                  <p key={correctIndex}>
                    ✓{" "}
                    {question.options?.[correctIndex] ??
                      `اختيار رقم ${correctIndex + 1}`}
                  </p>
                ))}

                <p
                  style={{
                    fontWeight: "bold",
                    color: isCorrect ? "green" : "crimson",
                  }}
                >
                  {isCorrect
                    ? "إجابة صحيحة"
                    : "إجابة غير صحيحة"}
                </p>
              </div>
            ) : question?.type === "essay" ? (
              <div style={{ marginTop: 10 }}>
                <b>إجابة الطالب:</b>

                <p style={{ whiteSpace: "pre-wrap" }}>
                  {String(
                    answer.answer ||
                    "لم يكتب الطالب إجابة."
                  )}
                </p>
              </div>
            ) : (
              <p className="muted">
                {Array.isArray(answer.answer)
                  ? answer.answer.join(", ")
                  : answer.answer}
                {" — تفاصيل السؤال غير متاحة."}
              </p>
            )}

            <div className="field" style={{ marginTop: 12 }}>
              <label>
                درجة السؤال
                {question ? ` (من ${question.points})` : ""}
              </label>

              <input
                type="number"
                min="0"
                max={question?.points}
                value={answer.earned ?? 0}
                onChange={(e) =>
                  changeGrade(index, Number(e.target.value))
                }
              />
            </div>
          </div>
        );
      })}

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
