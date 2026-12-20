export type DomainMember = {
  name: string;
  course: string;
  role: string;
  contributions: number;
  level: string;
  stack: string;
  image?: string;
};

export type Domain = {
  number: string;
  slug: string;
  name: string;
  code: string;
  intro: string;
  focus: string[];
  image: string;
  gallery: { title: string; caption: string; image: string }[];
  members: DomainMember[];
  directoryMembers?: { name: string; role: string }[];
};

const domainContent: Omit<Domain, "number" | "image" | "gallery">[] = [
  {
    slug: "technical",
    name: "Technical",
    code: "TECH",
    intro: "Builders shipping products, infrastructure, open source and intelligent systems.",
    focus: ["Web & App Development", "Problem Solving", "Open Source"],
    members: [
      { name: "SHARDUL PATHAK", course: "CSE / 2ND YEAR", role: "OPEN SOURCE BUILDER", contributions: 37, level: "07", stack: "REACT / NODE / GITHUB" },
      { name: "SARVESH HARDAS", course: "IT / 3RD YEAR", role: "BACKEND BUILDER", contributions: 32, level: "06", stack: "RUST / GO / LINUX" },
      { name: "VARAD RAUT", course: "AI / 3RD YEAR", role: "ML EXPLORER", contributions: 26, level: "05", stack: "PYTHON / PYTORCH / DATA" },
    ],
  },
  {
    slug: "graphics",
    name: "Graphics",
    code: "GFX",
    intro: "Visual thinkers shaping identity, interfaces and every chapter touchpoint.",
    focus: ["Visual Design", "Brand Identity", "UI / UX"],
    members: [
      { name: "NEHA IYER", course: "IT / 2ND YEAR", role: "DESIGN ENGINEER", contributions: 22, level: "04", stack: "FIGMA / REACT / MOTION" },
      { name: "AARYA DESHMUKH", course: "CSE / 2ND YEAR", role: "VISUAL DESIGNER", contributions: 20, level: "04", stack: "FIGMA / BRAND / TYPE" },
      { name: "RIYA SEN", course: "DESIGN / 1ST YEAR", role: "GRAPHIC DESIGNER", contributions: 17, level: "03", stack: "ILLUSTRATOR / PS / CANVA" },
    ],
  },
  {
    slug: "media",
    name: "Media",
    code: "MEDIA",
    intro: "Storytellers documenting the people, process and energy behind every build.",
    focus: ["Photography & Video", "Editing", "Content Creation"],
    members: [
      { name: "MEERA KULKARNI", course: "CSE / 2ND YEAR", role: "CONTENT PRODUCER", contributions: 24, level: "05", stack: "VIDEO / PHOTO / EDIT" },
      { name: "OM PATIL", course: "IT / 2ND YEAR", role: "VIDEO EDITOR", contributions: 19, level: "04", stack: "PREMIERE / AE / STORY" },
      { name: "SANA KHAN", course: "AI / 2ND YEAR", role: "TECHNICAL WRITER", contributions: 19, level: "04", stack: "BLOGS / DOCS / SOCIAL" },
    ],
  },
  {
    // Keep the existing public URL so existing links and bookmarks continue to work.
    slug: "public-relations",
    name: "Public Relation",
    code: "PR",
    intro: "Connectors building partnerships, chapter visibility and community trust.",
    focus: ["Outreach", "Partnerships", "Communication"],
    members: [
      { name: "ANANYA JOSHI", course: "CSE / 2ND YEAR", role: "PUBLIC RELATION LEAD", contributions: 28, level: "06", stack: "OUTREACH / PARTNERS / PRESS" },
      { name: "DEV MALHOTRA", course: "BBA / 2ND YEAR", role: "COMMUNITY OUTREACH", contributions: 21, level: "04", stack: "SOCIAL / CAMPUS / NETWORK" },
      { name: "ISHA NAIR", course: "IT / 1ST YEAR", role: "PARTNERSHIP BUILDER", contributions: 16, level: "03", stack: "EMAIL / EVENTS / RELATIONS" },
    ],
  },
  {
    slug: "management",
    name: "Management",
    code: "MGMT",
    intro: "Operators aligning people, timelines and resources to keep the chapter moving.",
    focus: ["Event Planning", "Operations", "Team Coordination"],
    members: [
      { name: "ARJUN RAO", course: "CSE / 3RD YEAR", role: "OPERATIONS LEAD", contributions: 21, level: "04", stack: "PLANNING / OPS / PEOPLE" },
      { name: "KAVYA SHAH", course: "BBA / 2ND YEAR", role: "EVENT MANAGER", contributions: 20, level: "04", stack: "EVENTS / BUDGET / LOGISTICS" },
      { name: "NIKHIL JAIN", course: "IT / 2ND YEAR", role: "PROGRAM COORDINATOR", contributions: 18, level: "03", stack: "ROADMAP / TEAMS / DELIVERY" },
    ],
  },
  {
    slug: "heads",
    name: "Heads",
    code: "HEADS",
    intro: "The chapter’s president and vice president setting direction and keeping our community moving forward.",
    focus: ["Direction", "Community", "Leadership"],
    members: [],
    directoryMembers: [
      { name: "Muskan Kasat", role: "President" },
      { name: "Sarvesh Hardas", role: "Vice President" },
    ],
  },
  {
    slug: "leads",
    name: "Leads",
    code: "LEADS",
    intro: "The domain leads guiding teams, shaping ideas and bringing every part of the chapter to life.",
    focus: ["Technical", "Management", "PR", "Graphics", "Media", "Outreach"],
    members: [],
    directoryMembers: [
      { name: "Shardul Pathak", role: "Technical Lead" },
      { name: "Shlok Tiwari", role: "Management Lead" },
      { name: "Sumit Yeotkar", role: "PR Lead" },
      { name: "Vanshika Rao", role: "Graphics Lead" },
      { name: "Krrish Parmar", role: "Media Lead" },
      { name: "Varad Raut", role: "Outreach Lead" },
    ],
  },
  {
    slug: "executive-members",
    name: "Executive Members",
    code: "EXEC",
    intro: "The people who turn plans into action and bring the GFG RBU community together.",
    focus: ["Teamwork", "Execution", "Community"],
    members: [],
    directoryMembers: [
      { name: "Rani Thatkar", role: "Executive Member" },
      { name: "Varunvi Sahu", role: "Executive Member" },
      { name: "Neha Tated", role: "Executive Member" },
      { name: "Krish Parothi", role: "Executive Member" },
      { name: "Arya Mahajan", role: "Executive Member" },
      { name: "Soumya Gawande", role: "Executive Member" },
      { name: "Swanandi Kayarkar", role: "Executive Member" },
      { name: "Pradaksh Sawai", role: "Executive Member" },
      { name: "Bhuvisha Nagrecha", role: "Executive Member" },
      { name: "Hardik Agrawal", role: "Executive Member" },
      { name: "Simran Ghadwe", role: "Executive Member" },
      { name: "Prarthana Agrawal", role: "Executive Member" },
      { name: "Virendra Uplenchwar", role: "Executive Member" },
      { name: "Apoorva Chaudhary", role: "Executive Member" },
      { name: "Diyansh Wasnik", role: "Executive Member" },
    ],
  },
];

export const domains: Domain[] = domainContent.map((domain, index) => {
  const artworkSlug = ["heads", "leads", "executive-members"].includes(domain.slug) ? "management" : domain.slug;

  return {
    ...domain,
    number: String(index + 1).padStart(2, "0"),
    image: `/assets/domains/${artworkSlug}-01.svg`,
    gallery: [
    { title: "Inside the domain", caption: "A glimpse into the people and work behind the scenes.", image: `/assets/domains/${artworkSlug}-01.svg` },
    { title: "What we create", caption: "Ideas, experiments and projects brought to life together.", image: `/assets/domains/${artworkSlug}-02.svg` },
    { title: "Community in action", caption: "Learning, collaborating and building as one team.", image: `/assets/domains/${artworkSlug}-03.svg` },
    ],
  };
});

export function getDomain(slug: string) {
  return domains.find((domain) => domain.slug === slug);
}
