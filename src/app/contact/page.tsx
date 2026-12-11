import type { Metadata } from "next";
import { ContactOverview } from "@/features/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Initiate a project brief, apply to collaborate, or reach The Philip Agency studio directly.",
};

export default function ContactPage() {
  return <ContactOverview />;
}