export type Role = 'trainee' | 'admin';
export type Lang = 'en' | 'am';
export type RegStatus = 'pending' | 'approved' | 'rejected' | 'correction' | 'cancelled';
export type TrainingStatus = 'draft' | 'open' | 'closed' | 'completed';
export type Visibility = 'public' | 'link' | 'draft';
export type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'select' | 'multiselect' | 'checkbox' | 'yesno' | 'file';

export interface User {
  id: string; name: string; email: string; phone: string; gender: string; birthDate: string;
  region: string; city: string; education: string; occupation: string; employer: string;
  language: Lang; emailVerified: boolean; smsOptOut: boolean; role: Role; createdAt: string; active: boolean;
  mergedEmails?: string[];
}
export interface Category { id: string; name: string }
export interface FormField {
  id: string; label: string; labelAm?: string; help?: string; type: FieldType; required: boolean;
  options?: string[]; locked?: boolean; hidden?: boolean; showIf?: { fieldId: string; equals: string };
}
export interface Session { id: string; no: number; date: string; start: string; end: string; topic: string; venue: string; trainerId: string }
export interface Trainer { id: string; name: string; title: string; bio: string; phone: string; email: string; modules: string[] }
export interface Material { id: string; title: string; kind: 'file' | 'link'; sessionNo?: number; size?: string; url?: string; downloads: number; visible: boolean }
export interface Training {
  id: string; slug: string; title: string; description: string; categoryId: string;
  mode: 'In person' | 'Online' | 'Hybrid'; venue: string; language: string; audience: string; outcomes: string[];
  banner?: string; fee: number; capacity: number; startDate: string; endDate: string; deadline: string;
  status: TrainingStatus; visibility: Visibility; tone: number;
  allowGroup: boolean; groupMin: number; groupMax: number; discountFrom: number; discountPct: number;
  form: FormField[]; sessions: Session[]; trainerIds: string[]; materials: Material[];
  completion: { minAttendance: number; passMark: number; requireSurvey: boolean };
  surveyOpen: boolean; surveyQuestions?: string[]; reminders: { d3: boolean; d1: boolean; morning: boolean };
  sources: Record<string, number>;
}
export interface Participant { id: string; name: string; email: string; phone: string; gender: string; status: 'pending' | 'approved' | 'removed'; reason?: string; userId?: string; answers?: Record<string, string> }
export interface Registration {
  id: string; trainingId: string; userId: string; type: 'individual' | 'group'; groupName?: string; groupTin?: string;
  participants: Participant[]; status: RegStatus; expected: number; amountPaid: number; reference: string;
  receiptName: string; receiptData?: string; note: string; answers: Record<string, string>; adminNote?: string;
  submittedAt: string; reviewedAt?: string; resubmissions: number; source: string;
}
export interface Certificate { id: string; code: string; trainingId: string; userId: string; issuedAt: string; status: 'valid' | 'revoked' }
export interface Feedback { id: string; trainingId: string; userId: string; rating: number; content: number; trainer: number; venue: number; materials: number; recommend: number; comment: string; anonymous: boolean; at: string; extra?: Record<string, string> }
export interface Message { id: string; channel: 'email' | 'sms'; to: string; subject: string; body: string; status: 'sent' | 'delivered' | 'failed'; time: string; cost?: number }
export interface AuditEntry { id: string; actor: string; action: string; target: string; detail: string; time: string }
export interface PayAccount { id: string; bank: string; name: string; number: string }
export interface Settings {
  company: string; motto: string; address: string; phone: string; email: string; website: string; telegram: string; signatory: string; signatoryTitle: string;
  smsProvider: string; senderName: string; reminderTimes: string; defaultLang: Lang; weeklySummary: boolean; payAccounts: PayAccount[];
}
export interface DataState {
  users: User[]; categories: Category[]; trainers: Trainer[]; trainings: Training[]; registrations: Registration[];
  attendance: Record<string, boolean>; grades: { trainingId: string; userId: string; assessment: string; score: number; max: number }[];
  certificates: Certificate[]; feedback: Feedback[]; messages: Message[]; audit: AuditEntry[]; settings: Settings;
  dismissedDuplicates: string[]; templates: { id: string; name: string; fields: FormField[] }[];
}
export const REG_LABEL: Record<RegStatus, string> = { pending: 'Pending review', approved: 'Approved', rejected: 'Rejected', correction: 'Correction needed', cancelled: 'Cancelled' };
