import type { DataState, FormField, Registration, Session, Training, User, RegStatus, Participant } from './types';

const BASE = new Date('2026-12-16T08:00:00').getTime();
const ago = (h: number) => new Date(BASE - h * 3600000).toISOString();
export const SEED_NOW = BASE;

const user = (id: string, name: string, email: string, phone: string, gender: string, birth: string, region: string, city: string, edu: string, occ: string, emp: string, extra: Partial<User> = {}): User => ({
  id, name, email, phone, gender, birthDate: birth, region, city, education: edu, occupation: occ, employer: emp,
  language: 'en', emailVerified: true, smsOptOut: false, role: 'trainee', createdAt: ago(24 * 60), active: true, ...extra,
});

export const REGIONS = ['Addis Ababa', 'Oromia', 'Amhara', 'Tigray', 'Sidama', 'South Ethiopia', 'Central Ethiopia', 'Dire Dawa', 'Harari', 'Somali', 'Afar', 'Benishangul-Gumuz', 'Gambela'];
export const EDUCATION = ['Secondary', 'Diploma', 'Bachelor', 'Master', 'Doctorate'];

const users: User[] = [
  user('u1', 'Selamawit Bekele', 'selamawit.bekele@example.com', '+251911223344', 'Female', '1994-03-12', 'Addis Ababa', 'Bole', 'Master', 'Programme officer', 'Africa Health Collaborative', { createdAt: ago(24 * 90) }),
  user('u2', 'Dawit Mekonnen', 'dawit.mekonnen@example.com', '+251922334455', 'Male', '1990-07-21', 'Addis Ababa', 'Kirkos', 'Bachelor', 'Accountant', 'MSA Business Group'),
  user('u3', 'Abebe Kebede', 'abebe.kebede@example.com', '+251933445566', 'Male', '1986-01-30', 'Oromia', 'Adama', 'Bachelor', 'Operations manager', 'Gebrehier Industry'),
  user('u4', 'Hiwot Tesfaye', 'hiwot.tesfaye@example.com', '+251944556677', 'Female', '1997-11-05', 'Amhara', 'Bahir Dar', 'Diploma', 'Entrepreneur', 'Self-employed'),
  user('u5', 'Bethlehem Assefa', 'bethlehem.assefa@example.com', '+251955667788', 'Female', '1999-02-18', 'Addis Ababa', 'Yeka', 'Bachelor', 'Teacher', 'One Planet College'),
  user('u6', 'Yared Girma', 'yared.girma@example.com', '+251966778899', 'Male', '1992-09-09', 'Sidama', 'Hawassa', 'Bachelor', 'Trainer', 'Bios Information College'),
  user('u7', 'Meron Tadesse', 'meron.tadesse@aacg.gov.et', '+251977889900', 'Female', '1988-05-24', 'Addis Ababa', 'Arada', 'Master', 'HR specialist', 'Addis Ababa City Administration'),
  user('u8', 'Kidus Alemayehu', 'kidus.alemayehu@example.com', '+251988990011', 'Male', '1995-12-02', 'Addis Ababa', 'Lideta', 'Bachelor', 'Project coordinator', 'Farm Africa'),
  user('u9', 'Tigist Worku', 'tigist.worku@example.com', '+251911002233', 'Female', '1993-04-14', 'Tigray', 'Mekelle', 'Master', 'M&E officer', 'Mercy Corps'),
  user('u10', 'Nahom Desta', 'nahom.desta@example.com', '+251922113344', 'Male', '2000-08-27', 'Central Ethiopia', 'Wolkite', 'Diploma', 'Trainee facilitator', 'Youth network'),
  user('u11', 'Rahel Getachew', 'rahel.getachew@example.com', '+251933224455', 'Female', '1991-10-19', 'Addis Ababa', 'Nifas Silk', 'Bachelor', 'Marketing lead', 'TechnoBizia'),
  user('u12', 'Solomon Abate', 'solomon.abate@zelaki.com', '+251944335566', 'Male', '1984-06-06', 'Addis Ababa', 'Gulele', 'Bachelor', 'General manager', 'Zelaki Manufacturing PLC'),
  user('u13', 'Eden Haile', 'eden.haile@example.com', '+251955446677', 'Female', '1996-01-11', 'Dire Dawa', 'Dire Dawa', 'Bachelor', 'Consultant', 'Freelance'),
  user('u14', 'Biruk Mulatu', 'biruk.mulatu@example.com', '+251966557788', 'Male', '1989-03-03', 'Oromia', 'Jimma', 'Master', 'Research officer', 'Jimma University'),
  user('u15', 'Dawit Mekonnen', 'dawitm1990@example.org', '+251922334455', 'Male', '1990-07-21', 'Addis Ababa', 'Kirkos', 'Bachelor', 'Accountant', 'MSA Business Group', { createdAt: ago(24 * 9) }),
  user('u16', 'Hiwote Tesfaye', 'hiwote.tesfaye@example.com', '+251944556670', 'Female', '1997-11-05', 'Amhara', 'Bahir Dar', 'Diploma', 'Entrepreneur', 'Self-employed', { createdAt: ago(24 * 5) }),
  user('a1', 'Eyerusalem Tadesse', 'admin@dbhplc.com', '+251912206026', 'Female', '1988-08-08', 'Addis Ababa', 'Bole', 'Master', 'Training coordinator', 'DBH', { role: 'admin' }),
];

const sel = (id: string, label: string, options: string[], required = true, help?: string): FormField => ({ id, label, type: 'select', options, required, help });
const txt = (id: string, label: string, required = true, help?: string): FormField => ({ id, label, type: 'text', required, help });

function sessions(start: string, n: number, topics: string[], venue: string, trainers: string[], stepDays = 7, startTime = '09:00', endTime = '12:30'): Session[] {
  const d0 = new Date(start + 'T12:00:00');
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(d0.getTime() + i * stepDays * 86400000);
    return { id: `s-${start}-${i + 1}`, no: i + 1, date: d.toISOString().slice(0, 10), start: startTime, end: endTime, topic: topics[i % topics.length], venue, trainerId: trainers[i % trainers.length] };
  });
}

const baseT = {
  language: 'English', groupMin: 3, groupMax: 20, discountFrom: 5, discountPct: 10, surveyOpen: false,
  reminders: { d3: true, d1: true, morning: false }, materials: [] as Training['materials'], sources: {} as Record<string, number>,
  completion: { minAttendance: 75, passMark: 60, requireSurvey: false },
};

const trainings: Training[] = [
  {
    ...baseT, id: 't-lead', slug: 'executive-leadership-governance', title: 'Executive Leadership & Governance', categoryId: 'c-lead',
    description: 'A practical programme for senior managers and board members on leading change, strengthening governance and building accountable institutions.',
    mode: 'Hybrid', venue: 'DBH Training Hall, CMC Palm Building, 6th floor', audience: 'Senior managers, directors and board members',
    outcomes: ['Lead organisational change with a clear mindset', 'Apply governance and accountability frameworks', 'Build a performance culture across teams', 'Make evidence-based strategic decisions'],
    fee: 12500, capacity: 30, startDate: '2027-01-20', endDate: '2027-03-10', deadline: '2027-01-12', status: 'open', visibility: 'public', tone: 0, allowGroup: true, trainerIds: ['tr1', 'tr2'],
    form: [txt('f-pos', 'Current position', true, 'For example: General Manager'), sel('f-exp', 'Years of management experience', ['0–2', '3–5', '6–10', 'More than 10']), sel('f-org', 'Organisation type', ['Government', 'Private company', 'NGO / development partner', 'University', 'Other']), { id: 'f-goal', label: 'What do you want to achieve from this training?', type: 'textarea', required: false }],
    sessions: sessions('2027-01-20', 8, ['Leadership mindset', 'Change management', 'Governance foundations', 'Strategic thinking', 'Performance culture', 'Decision making with evidence', 'Executive communication', 'Action planning'], 'DBH Training Hall', ['tr1', 'tr2'], 7, '14:00', '17:30'),
    materials: [{ id: 'm1', title: 'Participant manual — Executive Leadership', kind: 'file', size: '4.2 MB', downloads: 0, visible: true }],
    sources: { Telegram: 41, Facebook: 18, Website: 22, Partner: 9 },
  },
  {
    ...baseT, id: 't-digi', slug: 'digital-literacy-business-excel', title: 'Digital Literacy & Business Excel', categoryId: 'c-digi',
    description: 'Hands-on digital skills for work: email, documents, spreadsheets, online safety and using Excel for business records and reports.',
    mode: 'In person', venue: 'DBH Computer Lab, CMC Palm Building', audience: 'Office staff, young professionals, small business owners',
    outcomes: ['Use email, cloud storage and documents confidently', 'Build business spreadsheets and charts in Excel', 'Protect accounts and data online'],
    fee: 4500, capacity: 40, startDate: '2027-01-12', endDate: '2027-02-16', deadline: '2027-01-08', status: 'open', visibility: 'public', tone: 1, allowGroup: true, trainerIds: ['tr3'],
    form: [sel('f-skill', 'Current computer skill level', ['Beginner', 'Some experience', 'Comfortable']), { id: 'f-laptop', label: 'Will you bring your own laptop?', type: 'yesno', required: true }, txt('f-emp', 'Employer or school', false)],
    sessions: sessions('2027-01-12', 6, ['Computer basics and online safety', 'Email and cloud tools', 'Documents and reports', 'Excel basics', 'Excel formulas and charts', 'Business records project'], 'DBH Computer Lab', ['tr3'], 7),
    sources: { Telegram: 55, Facebook: 12, Website: 30, Partner: 14 },
  },
  {
    ...baseT, id: 't-me', slug: 'monitoring-evaluation-fundamentals', title: 'Monitoring & Evaluation Fundamentals', categoryId: 'c-me',
    description: 'Design results frameworks, choose indicators, collect and analyse data, and report to donors with confidence.',
    mode: 'Online', venue: 'Zoom — link sent after approval', audience: 'Programme staff, M&E officers, project managers',
    outcomes: ['Build a results framework and indicators', 'Plan data collection and quality checks', 'Report and use evidence for learning'],
    fee: 6800, capacity: 35, startDate: '2027-02-03', endDate: '2027-03-17', deadline: '2027-01-30', status: 'open', visibility: 'public', tone: 2, allowGroup: true, trainerIds: ['tr4'],
    form: [{ id: 'f-ngo', label: 'Do you work for an NGO or development partner?', type: 'yesno', required: true }, { id: 'f-ngoname', label: 'Organisation name', type: 'text', required: true, showIf: { fieldId: 'f-ngo', equals: 'Yes' } }, sel('f-me', 'Experience with M&E', ['None', 'Some', 'Regular practice'])],
    sessions: sessions('2027-02-03', 6, ['M&E systems overview', 'Results frameworks', 'Indicators and KPIs', 'Data collection', 'Analysis and reporting', 'Learning and evaluation'], 'Zoom', ['tr4'], 7, '18:00', '20:30'),
    sources: { Telegram: 27, Facebook: 8, Website: 19, Partner: 4 },
  },
  {
    ...baseT, id: 't-tot', slug: 'training-of-trainers-facilitation', title: 'Training of Trainers (TOT): Facilitation Skills', categoryId: 'c-tot',
    description: 'Learner-centred facilitation, adult learning principles, session design, assessment and coaching for new and experienced trainers.',
    mode: 'In person', venue: 'DBH Training Hall, CMC Palm Building', audience: 'Trainers, facilitators, teachers and HR developers',
    outcomes: ['Design participatory training sessions', 'Facilitate with confidence and handle group dynamics', 'Assess learning and give feedback'],
    fee: 9800, capacity: 12, startDate: '2026-12-01', endDate: '2027-02-16', deadline: '2026-12-20', status: 'open', visibility: 'public', tone: 3, allowGroup: false, trainerIds: ['tr1', 'tr5'],
    form: [{ id: 'f-years', label: 'Years of facilitation experience', type: 'number', required: true }, { id: 'f-cv', label: 'Upload your CV', type: 'file', required: true, help: 'PDF or Word, up to 5 MB' }, { id: 'f-topics', label: 'Topics you train today', type: 'textarea', required: false }],
    sessions: sessions('2026-12-01', 12, ['Adult learning principles', 'Training needs and objectives', 'Session design', 'Facilitation techniques', 'Group dynamics', 'Participatory methods', 'Assessment tools', 'Coaching and feedback', 'Microteaching 1', 'Microteaching 2', 'Evaluation', 'Action plans'], 'DBH Training Hall', ['tr1', 'tr5'], 7),
    materials: [{ id: 'm2', title: 'Facilitator guide (PDF)', kind: 'file', size: '6.8 MB', downloads: 9, visible: true }, { id: 'm3', title: 'Session 1 slides', kind: 'file', sessionNo: 1, size: '2.1 MB', downloads: 8, visible: true }, { id: 'm4', title: 'Session 2 recording', kind: 'link', sessionNo: 2, downloads: 5, visible: true }],
    sources: { Telegram: 30, Facebook: 7, Website: 16, Partner: 12 },
  },
  {
    ...baseT, id: 't-ent', slug: 'entrepreneurship-business-plan', title: 'Entrepreneurship & Business Plan Clinic', categoryId: 'c-ent',
    description: 'From idea to investable plan: market opportunity, business model, financial literacy and pitching.',
    mode: 'In person', venue: 'DBH Training Hall, CMC Palm Building', audience: 'Start-ups, young entrepreneurs and SME owners',
    outcomes: ['Validate a business idea with the market', 'Build a business model and plan', 'Pitch to investors and partners'],
    fee: 5200, capacity: 30, startDate: '2027-02-15', endDate: '2027-03-29', deadline: '2027-02-10', status: 'open', visibility: 'public', tone: 4, allowGroup: true, trainerIds: ['tr6'],
    form: [sel('f-stage', 'Stage of your business', ['Idea only', 'Started less than 1 year ago', 'Running 1–3 years', 'Running 3+ years']), txt('f-idea', 'Describe your business in one sentence', true)],
    sessions: sessions('2027-02-15', 6, ['Idea and opportunity', 'Customer research', 'Business model', 'Financial literacy', 'Business plan', 'Pitch day'], 'DBH Training Hall', ['tr6'], 7),
    sources: { Telegram: 19, Facebook: 14, Website: 11, Partner: 3 },
  },
  {
    ...baseT, id: 't-pm', slug: 'project-management-essentials', title: 'Project Management Essentials', categoryId: 'c-pm',
    description: 'Plan, run and close projects: scope, schedule, budget, risk and stakeholder management.',
    mode: 'In person', venue: 'DBH Training Hall, CMC Palm Building', audience: 'Project coordinators and team leaders',
    outcomes: ['Plan scope, schedule and budget', 'Manage risks and stakeholders', 'Report progress and close projects'],
    fee: 6000, capacity: 25, startDate: '2026-09-15', endDate: '2026-11-03', deadline: '2026-09-10', status: 'completed', visibility: 'public', tone: 5, allowGroup: true, trainerIds: ['tr2'], surveyOpen: true,
    form: [txt('f-role', 'Your role in projects', true)],
    sessions: sessions('2026-09-15', 8, ['Project basics', 'Scope', 'Schedule', 'Budget', 'Risk', 'Stakeholders', 'Reporting', 'Closing and review'], 'DBH Training Hall', ['tr2'], 7),
    materials: [{ id: 'm5', title: 'Project templates pack', kind: 'file', size: '1.4 MB', downloads: 6, visible: true }],
    sources: { Telegram: 20, Facebook: 5, Website: 10, Partner: 6 },
  },
  {
    ...baseT, id: 't-logi', slug: 'logistics-supply-chain-partners', title: 'Logistics & Supply Chain for Partner Staff', categoryId: 'c-log',
    description: 'A private programme for invited partner staff on procurement, warehousing and last-mile delivery.',
    mode: 'In person', venue: 'Client site, Kaliti', audience: 'Invited partner staff only', outcomes: ['Plan procurement and inventory', 'Improve warehouse and delivery flow'],
    fee: 8200, capacity: 25, startDate: '2027-03-02', endDate: '2027-04-06', deadline: '2027-02-25', status: 'open', visibility: 'link', tone: 6, allowGroup: true, trainerIds: ['tr6'],
    form: [txt('f-company', 'Company', true)], sessions: sessions('2027-03-02', 5, ['Procurement', 'Inventory', 'Warehousing', 'Transport', 'Last-mile'], 'Client site, Kaliti', ['tr6'], 7), sources: { Partner: 12 },
  },
  {
    ...baseT, id: 't-strat', slug: 'strategic-thinking-masterclass', title: 'Strategic Thinking Masterclass', categoryId: 'c-str',
    description: 'Systems thinking and Blue Ocean strategy for leadership teams.', mode: 'Hybrid', venue: 'To be confirmed', audience: 'Leadership teams', outcomes: ['Think in systems', 'Find uncontested market space'],
    fee: 10500, capacity: 25, startDate: '2027-04-12', endDate: '2027-05-17', deadline: '2027-04-05', status: 'draft', visibility: 'draft', tone: 7, allowGroup: true, trainerIds: [],
    form: [], sessions: [], sources: {},
  },
];

export const CATEGORIES = [
  ['c-tot', 'Training of Trainers'], ['c-digi', 'Digital Literacy & Business Skills'], ['c-lead', 'Corporate Leadership'], ['c-exec', 'Executive Acceleration & Mentorship'],
  ['c-ent', 'Entrepreneurship & Innovation'], ['c-pm', 'Project Management'], ['c-me', 'Monitoring & Evaluation'], ['c-str', 'Strategic Thinking'], ['c-log', 'Logistics & Supply Chain'],
].map(([id, name]) => ({ id, name }));

const trainers = [
  { id: 'tr1', name: 'Dr. Mekdes Alemu', title: 'Senior trainer, leadership and TOT', bio: 'Over 15 years designing and delivering leadership, change-management and Training of Trainers programmes for government, universities and development partners.', phone: '+251911400101', email: 'mekdes@dbhplc.com', modules: ['Leadership mindset', 'Change management', 'Adult learning'] },
  { id: 'tr2', name: 'Ato Tewodros Haile', title: 'Governance and project management expert', bio: 'Former programme director with deep experience in governance reform, project delivery and organisational capacity building.', phone: '+251911400102', email: 'tewodros@dbhplc.com', modules: ['Governance', 'Project management', 'Performance culture'] },
  { id: 'tr3', name: 'W/ro Hanna Girma', title: 'Digital skills trainer', bio: 'Digital literacy and Excel trainer for youth employability programmes.', phone: '+251911400103', email: 'hanna@dbhplc.com', modules: ['Digital literacy', 'Excel for business'] },
  { id: 'tr4', name: 'Dr. Yonas Bekele', title: 'M&E and research specialist', bio: 'Designs M&E systems, baseline and end-line studies and learning frameworks for donor-funded programmes.', phone: '+251911400104', email: 'yonas@dbhplc.com', modules: ['M&E systems', 'Results frameworks', 'Data analysis'] },
  { id: 'tr5', name: 'Ato Samuel Tadesse', title: 'Facilitation coach', bio: 'Facilitation and coaching specialist focused on participatory methods and assessment.', phone: '+251911400105', email: 'samuel@dbhplc.com', modules: ['Facilitation', 'Coaching and feedback'] },
  { id: 'tr6', name: 'W/ro Liya Mulugeta', title: 'Entrepreneurship and supply chain consultant', bio: 'Supports start-ups and SMEs with business models, financial literacy, logistics and supply chain planning.', phone: '+251911400106', email: 'liya@dbhplc.com', modules: ['Business models', 'Financial literacy', 'Logistics'] },
];

let rc = 0;
function reg(trainingId: string, userId: string, status: RegStatus, paid: number, ref: string, hoursAgo: number, extra: Partial<Registration> = {}): Registration {
  const t = trainings.find(x => x.id === trainingId)!;
  return {
    id: `r${++rc}`, trainingId, userId, type: 'individual', participants: [], status, expected: t.fee, amountPaid: paid, reference: ref,
    receiptName: `receipt-${ref.toLowerCase()}.jpg`, note: '', answers: {}, submittedAt: ago(hoursAgo), resubmissions: 0, source: 'Website',
    reviewedAt: status === 'pending' ? undefined : ago(Math.max(1, hoursAgo - 10)), ...extra,
  };
}
const parts = (list: [string, string, string, string][], status: Participant['status'] = 'pending'): Participant[] =>
  list.map(([name, email, phone, gender], i) => ({ id: `p${rc + 1}-${i}`, name, email, phone, gender, status }));

const registrations: Registration[] = [
  ...['u1', 'u2', 'u3', 'u4', 'u5', 'u6'].map((u, i) => reg('t-pm', u, 'approved', 6000, `PM26${100 + i}`, 24 * 100 - i, { answers: { 'f-role': 'Project coordinator' }, source: 'Telegram' })),
  ...['u6', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u3'].map((u, i) => reg('t-tot', u, 'approved', 9800, `TOT26${200 + i}`, 24 * 25 - i, { answers: { 'f-years': String(2 + i), 'f-cv': 'cv.pdf' }, source: i % 2 ? 'Telegram' : 'Website' })),
  reg('t-digi', 'u1', 'approved', 4500, 'TB7720118', 24 * 6, { answers: { 'f-skill': 'Some experience', 'f-laptop': 'Yes' }, source: 'Telegram' }),
  reg('t-digi', 'u5', 'approved', 4500, 'TB7720145', 24 * 4, { answers: { 'f-skill': 'Beginner', 'f-laptop': 'No' } }),
  reg('t-digi', 'u2', 'pending', 4500, 'TB7720301', 5, { answers: { 'f-skill': 'Comfortable', 'f-laptop': 'Yes' } }),
  reg('t-digi', 'u4', 'pending', 4500, 'FT26348X9', 18, { answers: { 'f-skill': 'Some experience', 'f-laptop': 'Yes' }, source: 'Facebook' }),
  {
    ...reg('t-digi', 'u7', 'pending', 24300, 'CBE0098123', 9, { type: 'group', groupName: 'Bureau of Labor and Skills — Addis Ababa City Administration', groupTin: '0012345678', expected: 24300, source: 'Partner', note: 'Six staff of the Skills Productivity Improvement Excellence Center.' }),
    participants: parts([['Selam Wondimu', 'selam.w@aacg.gov.et', '+251911000001', 'Female'], ['Mulugeta Fikre', 'mulugeta.f@aacg.gov.et', '+251911000002', 'Male'], ['Aster Belay', 'aster.b@aacg.gov.et', '+251911000003', 'Female'], ['Dagim Seyoum', 'dagim.s@aacg.gov.et', '+251911000004', 'Male'], ['Fikirte Yilma', 'fikirte.y@aacg.gov.et', '+251911000005', 'Female'], ['Henok Alemu', '', '+251911000006', 'Male']]),
  },
  reg('t-lead', 'u1', 'correction', 12500, 'TB7719990', 30, { adminNote: 'The receipt photo is blurry and the reference number is not readable. Please upload a clearer photo or the PDF from Telebirr.', answers: { 'f-pos': 'Programme officer', 'f-exp': '6–10', 'f-org': 'NGO / development partner' }, source: 'Telegram' }),
  reg('t-lead', 'u3', 'pending', 10000, 'CBE7781122', 22, { answers: { 'f-pos': 'Operations manager', 'f-exp': '6–10', 'f-org': 'Private company' }, note: 'I paid the early-bird amount advertised on Facebook.', source: 'Facebook' }),
  reg('t-lead', 'u8', 'pending', 12500, 'AWB5512003', 3, { answers: { 'f-pos': 'Project coordinator', 'f-exp': '3–5', 'f-org': 'NGO / development partner' }, source: 'Telegram' }),
  reg('t-lead', 'u13', 'rejected', 12500, 'FT26348X9', 70, { adminNote: 'This reference number belongs to another payment. We could not match the payment to your name.', answers: { 'f-pos': 'Consultant', 'f-exp': '3–5', 'f-org': 'Other' } }),
  {
    ...reg('t-lead', 'u12', 'approved', 45000, 'CBE0088771', 120, { type: 'group', groupName: 'Zelaki Manufacturing PLC', groupTin: '0044556677', expected: 45000, source: 'Partner', adminNote: 'Welcome — seats confirmed for four managers.' }),
    participants: parts([['Solomon Abate', 'solomon.abate@zelaki.com', '+251944335566', 'Male'], ['Mahlet Girma', 'mahlet.g@zelaki.com', '+251944335567', 'Female'], ['Eyob Tilahun', 'eyob.t@zelaki.com', '+251944335568', 'Male'], ['Zewditu Kassa', 'zewditu.k@zelaki.com', '+251944335569', 'Female']], 'approved'),
  },
  reg('t-me', 'u1', 'pending', 6800, 'TB7721010', 2, { answers: { 'f-ngo': 'Yes', 'f-ngoname': 'Africa Health Collaborative', 'f-me': 'Some' }, source: 'Telegram' }),
  reg('t-me', 'u9', 'approved', 6800, 'TB7720777', 24 * 5, { answers: { 'f-ngo': 'Yes', 'f-ngoname': 'Mercy Corps', 'f-me': 'Regular practice' } }),
  reg('t-me', 'u14', 'approved', 6800, 'CBE7700911', 24 * 3, { answers: { 'f-ngo': 'No', 'f-me': 'Some' } }),
  reg('t-me', 'u15', 'pending', 6800, 'TB7721055', 6, { answers: { 'f-ngo': 'No', 'f-me': 'None' }, source: 'Facebook' }),
  reg('t-ent', 'u16', 'pending', 5200, 'TB7721066', 8, { answers: { 'f-stage': 'Idea only', 'f-idea': 'Online marketplace for handmade textiles' }, source: 'Facebook' }),
  reg('t-ent', 'u11', 'pending', 5200, 'AWB5512100', 26, { answers: { 'f-stage': 'Started less than 1 year ago', 'f-idea': 'Subscription meal kits for office workers' }, source: 'Telegram' }),
  reg('t-ent', 'u4', 'approved', 5200, 'TB7720950', 24 * 2, { answers: { 'f-stage': 'Running 1–3 years', 'f-idea': 'Handwoven bags export' } }),
];

const attendance: Record<string, boolean> = {};
const putAtt = (t: string, u: string, present: number[]) => present.forEach((p, i) => { attendance[`${t}:${u}:${i + 1}`] = !!p; });
putAtt('t-pm', 'u1', [1, 1, 1, 1, 1, 1, 1, 1]); putAtt('t-pm', 'u2', [1, 1, 1, 0, 1, 1, 1, 1]); putAtt('t-pm', 'u3', [1, 1, 1, 1, 1, 0, 1, 1]);
putAtt('t-pm', 'u4', [1, 1, 1, 1, 1, 1, 0, 1]); putAtt('t-pm', 'u5', [1, 1, 1, 1, 0, 1, 1, 1]); putAtt('t-pm', 'u6', [1, 0, 1, 0, 0, 1, 0, 0]);
['u6', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u3'].forEach((u, i) => putAtt('t-tot', u, [1, 1, i % 4 !== 3 ? 1 : 0, i % 5 !== 4 ? 1 : 0]));
const grades: DataState['grades'] = [];
([['u1', 92], ['u2', 78], ['u3', 85], ['u4', 88], ['u5', 74], ['u6', 52]] as [string, number][]).forEach(([u, s]) => {
  grades.push({ trainingId: 't-pm', userId: u, assessment: 'Final project', score: s, max: 100 });
  grades.push({ trainingId: 't-pm', userId: u, assessment: 'Quiz', score: Math.round(s * 0.2), max: 20 });
});

const fbUsers = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'];
const feedback = [5, 5, 4, 5, 4, 3].map((r, i) => ({
  id: `fb${i}`, trainingId: 't-pm', userId: fbUsers[i], rating: r, content: r, trainer: Math.min(5, r + (i === 4 ? 1 : 0)), venue: [4, 5, 4, 4, 5, 3][i], materials: [5, 4, 4, 5, 4, 3][i],
  recommend: [10, 9, 8, 10, 8, 6][i],
  comment: ['Practical and well organised. The templates are already in use at my office.', 'Great trainer. I would like more case studies from Ethiopian projects.', 'Good content. Sessions sometimes ran late.', 'Excellent examples and group work.', 'The risk session was the most useful for me.', 'Useful, but I missed several sessions because of work.'][i],
  anonymous: i === 5, at: ago(24 * 40 - i),
}));

const certificates = ([['u1', 'DBH-7K3M-92QX'], ['u2', 'DBH-4TQ8-L5WA'], ['u3', 'DBH-9PD2-H7ZC'], ['u4', 'DBH-2VNB-6EJR']] as [string, string][]).map(([u, code], i) => ({ id: `c${i}`, code, trainingId: 't-pm', userId: u, issuedAt: ago(24 * 38), status: 'valid' as const }));

const msgs: [('email' | 'sms'), string, string, number][] = [
  ['email', 'selamawit.bekele@example.com', 'Correction needed — Executive Leadership & Governance', 20],
  ['email', 'dawit.mekonnen@example.com', 'We received your registration — Digital Literacy', 5],
  ['sms', '+251911223344', 'DBH: Your seat for Digital Literacy is confirmed. First session 12 Jan, 09:00, DBH Computer Lab.', 24 * 5],
  ['email', 'solomon.abate@zelaki.com', 'Group approved — Executive Leadership & Governance', 24 * 5],
  ['sms', '+251944335566', 'DBH: Reminder — Executive Leadership starts 20 Jan, 14:00.', 24 * 2],
  ['email', 'eden.haile@example.com', 'Registration rejected — Executive Leadership & Governance', 70],
  ['email', 'tigist.worku@example.com', 'Seat confirmed — Monitoring & Evaluation Fundamentals', 24 * 5],
  ['sms', '+251966778899', 'DBH: TOT session 4 moved to Tue 22 Dec, 09:00.', 24 * 3],
  ['email', 'meron.tadesse@aacg.gov.et', 'Group registration received — Digital Literacy', 9],
  ['email', 'hiwote.tesfaye@example.com', 'Verify your email', 24 * 5],
  ['sms', '+251955667788', 'DBH: Reminder — Digital Literacy starts 12 Jan 09:00.', 24],
  ['email', 'abebe.kebede@example.com', 'Your certificate — Project Management Essentials', 24 * 38],
];
const messages = msgs.map(([channel, to, subject, h], i) => ({
  id: `msg${i}`, channel, to, subject, body: subject, status: (i === 7 ? 'failed' : i % 3 === 2 ? 'delivered' : 'sent') as 'sent' | 'delivered' | 'failed', time: ago(h), cost: channel === 'sms' ? 0.9 : undefined,
}));

const audits: [string, string, string, string, number][] = [
  ['Eyerusalem Tadesse', 'registration.correction', 'Selamawit Bekele · Executive Leadership', 'Receipt not readable', 20],
  ['Eyerusalem Tadesse', 'registration.rejected', 'Eden Haile · Executive Leadership', 'Reference belongs to another payment', 70],
  ['Eyerusalem Tadesse', 'registration.approved', 'Zelaki Manufacturing PLC · Executive Leadership', '4 participants', 120],
  ['Eyerusalem Tadesse', 'training.updated', 'Digital Literacy & Business Excel', 'Capacity 35 → 40', 24 * 6],
  ['Eyerusalem Tadesse', 'attendance.saved', 'TOT · Session 3', '9 trainees', 24 * 8],
  ['Eyerusalem Tadesse', 'certificate.issued', 'Project Management Essentials', '4 certificates', 24 * 38],
  ['Eyerusalem Tadesse', 'settings.updated', 'Payment accounts', 'Added Awash Bank', 24 * 20],
];
const audit = audits.map(([actor, action, target, detail, h], i) => ({ id: `au${i}`, actor, action, target, detail, time: ago(h) }));

export const buildSeed = (): DataState => ({
  users, categories: CATEGORIES, trainers, trainings, registrations, attendance, grades, certificates, feedback, messages, audit,
  dismissedDuplicates: [],
  templates: [
    { id: 'tpl1', name: 'TOT intake', fields: trainings.find(t => t.id === 't-tot')!.form },
    { id: 'tpl2', name: 'Digital literacy intake', fields: trainings.find(t => t.id === 't-digi')!.form },
  ],
  settings: {
    company: 'DBH Training and Research Development PLC', motto: 'Developing Business Hallmark', address: 'CMC Palm Building, 6th floor, Office #606, Addis Ababa, Ethiopia',
    phone: '+251912206026', email: 'consultancy@dbhplc.com', website: 'https://dbhplc.com', telegram: 'https://t.me/dbhconsultancyplc',
    signatory: 'Dr. Mekdes Alemu', signatoryTitle: 'Managing Partner', smsProvider: 'Ethio telecom bulk SMS', senderName: 'DBH', reminderTimes: '3 days and 1 day before start, 08:00', defaultLang: 'en', weeklySummary: true,
    payAccounts: [
      { id: 'pa1', bank: 'Commercial Bank of Ethiopia', name: 'DBH Training and Research Development PLC', number: '1000123456789' },
      { id: 'pa2', bank: 'Awash Bank', name: 'DBH Training and Research Development PLC', number: '01320012345600' },
      { id: 'pa3', bank: 'Telebirr', name: 'DBH Training and Research Development PLC', number: '+251912206026' },
    ],
  },
});
