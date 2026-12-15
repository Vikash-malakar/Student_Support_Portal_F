import { GraduationCap, Home, CreditCard, Wifi, BookOpen } from 'lucide-react';

export const QUICK_CATEGORIES = [
  { id: 'hostel', label: 'Hostel & Mess', deptId: 'hostel', icon: Home },
  { id: 'exams', label: 'Exam & Results', deptId: 'academic', icon: GraduationCap },
  { id: 'fees', label: 'Fees & Accounts', deptId: 'finance', icon: CreditCard },
  { id: 'it', label: 'IT & Wi-Fi', deptId: 'it', icon: Wifi },
  { id: 'library', label: 'Library', deptId: 'academic', icon: BookOpen },
];

export const KNOWLEDGE_ARTICLES = [
  {
    title: 'Request an Admit Card or Result Correction',
    category: 'Exam & Results',
    readTime: 'Student guide',
    summary: 'Include your enrollment details and the relevant supporting document so the academic team can review your request.',
  },
  {
    title: 'Fee Receipt and Payment Reference',
    category: 'Fees & Accounts',
    readTime: 'Student guide',
    summary: 'Keep your transaction reference and payment receipt available when submitting a fee-related concern.',
  },
  {
    title: 'Campus Wi-Fi and LMS Access',
    category: 'IT & Wi-Fi',
    readTime: 'Student guide',
    summary: 'Describe the device, account and error message you are seeing. Never include your password in a query.',
  },
  {
    title: 'Hostel and Mess Maintenance Requests',
    category: 'Hostel & Mess',
    readTime: 'Student guide',
    summary: 'Mention your block or room and describe the issue clearly. Add a photo when it helps explain the concern.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How do I submit a grievance?',
    a: 'Choose Submit Grievance and follow the guided form. Keep the reference number shown after submission.',
  },
  {
    q: 'Can I track my complaint without logging in?',
    a: 'Use the reference number provided after submission in the Track Complaint section to look up its progress.',
  },
  {
    q: 'What information should I include?',
    a: 'Describe the issue clearly, select the closest department and attach relevant supporting documents. Do not share passwords or other account secrets.',
  },
  {
    q: 'What should I do if I need to add more information?',
    a: 'Open the tracking page for your query and review the available update options or contact the concerned department.',
  },
];
