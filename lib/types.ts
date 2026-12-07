export type StudentType = "سنتر" | "أونلاين";
export type ExamQuestion = {
  id: string; text: string; type: "mcq" | "essay"; options?: string[];
  correctAnswers?: number[]; maxSelections?: number; points: number;
};
export type Exam = {
  id: string; title: string; description?: string; grade: string;
  published: boolean; questions: ExamQuestion[]; createdAt?: unknown;
};
export type StudentInfo = {
  name: string; email: string; phone: string; parentPhone: string;
  governorate: string; studentType: StudentType; centerName: string;
};
