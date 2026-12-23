import type { Metadata } from "next";
import MentorsCatalogPage from "@/routes/mentors/MentorsCatalogPage";

export const metadata: Metadata = {
  title: "Mentors | GFG RBU",
  description:
    "Meet the experienced engineers, educators, and alumni mentoring the GeeksforGeeks RBU Campus Chapter.",
};

export default function MentorsPage() {
  return <MentorsCatalogPage />;
}
