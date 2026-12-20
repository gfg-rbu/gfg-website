import { Suspense } from "react";
import { notFound } from "next/navigation";
import EventDetailPage from "@/routes/event/EventDetailPage";
import { eventDetails } from "@/routes/event/data";

export function generateStaticParams() {
  return eventDetails.map(({ slug }) => ({ slug }));
}

async function EventPageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = eventDetails.findIndex((event) => event.slug === slug);
  if (index === -1) notFound();

  return <EventDetailPage event={eventDetails[index]} index={index} />;
}

export default function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={null}>
      <EventPageContent params={params} />
    </Suspense>
  );
}
