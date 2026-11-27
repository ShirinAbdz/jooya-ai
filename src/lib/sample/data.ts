// Placeholder content used by pages whose real data source is not wired up yet.
// Replace with Supabase queries when the tables exist.

export type L = { fa: string; en: string };

export const sampleJobs: {
  id: string;
  title: L;
  company: string;
  city: L;
  type: L;
  letter: string;
  match: number;
  status?: "reviewing" | "pending" | "rejected" | "shortlisted";
  daysAgo: number;
}[] = [
  {
    id: "1",
    title: { fa: "Frontend Developer", en: "Frontend Developer" },
    company: "TechNova",
    city: { fa: "تهران", en: "Tehran" },
    type: { fa: "دورکاری", en: "Remote" },
    letter: "T",
    match: 92,
    status: "reviewing",
    daysAgo: 3,
  },
  {
    id: "2",
    title: { fa: "Product Manager", en: "Product Manager" },
    company: "Persian Tech",
    city: { fa: "تهران", en: "Tehran" },
    type: { fa: "حضوری", en: "On-site" },
    letter: "P",
    match: 88,
    status: "pending",
    daysAgo: 5,
  },
  {
    id: "3",
    title: { fa: "Data Scientist", en: "Data Scientist" },
    company: "DataFlow",
    city: { fa: "دورکاری", en: "Remote" },
    type: { fa: "تمام‌وقت", en: "Full-time" },
    letter: "D",
    match: 81,
    status: "rejected",
    daysAgo: 9,
  },
  {
    id: "4",
    title: { fa: "UI/UX Designer", en: "UI/UX Designer" },
    company: "FardanTech",
    city: { fa: "تهران", en: "Tehran" },
    type: { fa: "ترکیبی", en: "Hybrid" },
    letter: "F",
    match: 79,
    status: "shortlisted",
    daysAgo: 12,
  },
];

export const sampleCandidates = [
  {
    name: { fa: "علی محمدی", en: "Ali Mohammadi" },
    role: "Front End Developer",
    city: { fa: "تهران", en: "Tehran" },
    match: 90,
    skills: ["React", "TypeScript", "Next.js"],
  },
  {
    name: { fa: "سارا احمدی", en: "Sara Ahmadi" },
    role: "UI/UX Designer",
    city: { fa: "اصفهان", en: "Isfahan" },
    match: 86,
    skills: ["Figma", "Design Systems", "Research"],
  },
  {
    name: { fa: "مهدی رضایی", en: "Mehdi Rezaei" },
    role: "Backend Developer",
    city: { fa: "شیراز", en: "Shiraz" },
    match: 82,
    skills: ["Node.js", "PostgreSQL", "Docker"],
  },
];

export const technologies = [
  { name: "React", cat: "frontend", color: "#087ea4" },
  { name: "Python", cat: "backend", color: "#3776ab" },
  { name: "JavaScript", cat: "frontend", color: "#c9a800" },
  { name: "TypeScript", cat: "frontend", color: "#3178c6" },
  { name: "Next.js", cat: "frontend", color: "#111827" },
  { name: "Node.js", cat: "backend", color: "#3c873a" },
  { name: "AWS", cat: "devops", color: "#e07b00" },
  { name: "Docker", cat: "devops", color: "#2496ed" },
  { name: "Figma", cat: "design", color: "#a259ff" },
  { name: "PostgreSQL", cat: "backend", color: "#336791" },
  { name: "Kubernetes", cat: "devops", color: "#326ce5" },
  { name: "Vue.js", cat: "frontend", color: "#42b883" },
] as const;
