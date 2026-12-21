export type RecentEventItem = {
  name: string;
  date: string;
  description: string;
};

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
  registration: string;
  status: "OPEN" | "CLOSED";
  image: string;
  recentEvents?: RecentEventItem[];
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
      "A maintained list of hackathons, deadlines and registration links.",
    cta: "VIEW CALENDAR",
    stamp: "DEADLINE TRACKER",
    tone: "green",
    registration: "",
    status: "OPEN",
    image: "/assets/events/hackathon-calendar-doodle.jpg",
  },
  {
    slug: "upcoming-events",
    date: "22",
    month: "NOV",
    title: "UPCOMING\nEVENTS",
    type: "WORKSHOPS. SESSIONS. MEETUPS.",
    meta: "6 SESSIONS / THIS MONTH",
    overview:
      "Hands-on workshops, technical talks and chapter meetups scheduled for the weeks ahead.",
    cta: "VIEW SCHEDULE",
    stamp: "CHAPTER SCHEDULE",
    tone: "green",
    registration: "",
    status: "OPEN",
    image: "/assets/events/upcoming-event-doodle.jpg",
  },
  {
    slug: "recent-events",
    date: "07",
    month: "OCT",
    title: "RECENT\nEVENTS",
    type: "RECAPS. HIGHLIGHTS. OPEN SOURCE.",
    meta: "RECENTLY HAPPENING / CHAPTER ARCHIVE",
    overview: "",
    cta: "VIEW RECENT",
    stamp: "RECENTLY HAPPENING",
    tone: "green",
    registration: "OPEN TO ALL",
    status: "OPEN",
    image: "/assets/events/recent-events-doodle.jpg",
    recentEvents: [
      {
        name: "GeekstoberFest",
        date: "7 OCT - 18 OCT",
        description:
          "An open source event where your contributions count, contribute, earn points, slay on the leaderboard and win the cash prize.",
      },
    ],
  },
];
