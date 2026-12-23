"use client";

import { useEffect } from "react";
import SiteNav, {
  saveSiteTheme,
  useSiteTheme,
} from "@/components/site-nav/SiteNav";
import MentorsSection from "./MentorsSection";

export default function MentorsCatalogPage() {
  const lightMode = useSiteTheme();

  useEffect(() => {
    document.documentElement.style.colorScheme = lightMode ? "light" : "dark";
    window.scrollTo(0, 0);
  }, [lightMode]);

  return (
    <div
      className={`app mentors-page ${
        lightMode ? "theme-light" : "theme-dark"
      }`}
    >
      <SiteNav
        lightMode={lightMode}
        onThemeToggle={() => saveSiteTheme(!lightMode)}
        active="mentors"
      />

      <main>
        <MentorsSection standalone />
      </main>
    </div>
  );
}
