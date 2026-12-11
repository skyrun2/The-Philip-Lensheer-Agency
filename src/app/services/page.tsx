import type { Metadata } from "next";
import { getServiceBranches, ServiceOverview } from "@/features/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Build / Code, Brand / Social Media, and AI capabilities.",
};

export default async function ServicesPage() {
  const branches = await getServiceBranches();
  return <ServiceOverview branches={branches} />;
}