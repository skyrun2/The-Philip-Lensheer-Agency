import type { Metadata } from "next";
import { AboutOverview } from "@/features/about";

export const metadata: Metadata = {
  title: "About",
  description: "Operating principles and craft behind The Philip Agency.",
};

export default function AboutPage() {
  return <AboutOverview />;
}