export type EventDetail = {
  slug: string;
  date: string;
  month: string;
  title: string;
  type: string;
  meta: string;
  overview: string;
  cta: string;
  stamp: string;
  tone: string;
  dateTime: string;
  location: string;
  registration: string;
  status: "OPEN" | "CLOSED";
  image: string;
};

export const eventDetails: EventDetail[] = [
  {
    slug: "hackathon-calendar",
    date: "15",
    month: "NOV",
    title: "HACKATHON\nCALENDAR",
    type: "DATES. DEADLINES. REGISTRATIONS.",
    meta: "12 HACKATHONS / ONE CALENDAR",
    overview:
      "A maintained list of hackathons, deadlines and registration links. The chapter brings teams together to review briefs, find collaborators, prepare submissions and move from first commit to final demo.",
    cta: "VIEW CALENDAR",
    stamp: "DEADLINE TRACKER",
    tone: "green",
    dateTime: "15 NOV 2025 / 09:00 AM",
    location: "MAIN AUDITORIUM / CAMPUS",
    registration: "240 BUILDERS",
    status: "OPEN",
    image: "/assets/events/hackathon-calendar.jpg",
  },
];
