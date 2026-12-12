import { notFound } from "next/navigation";
import {
  getSubServiceBySlugs,
  SubServiceDetails,
} from "@/features/services";

interface SubServicePageProps {
  params: Promise<{ branchSlug: string; subServiceSlug: string }>;
}

export default async function SubServicePage({ params }: SubServicePageProps) {
  const { branchSlug, subServiceSlug } = await params;

  if (branchSlug === "brand") {
    notFound();
  }

  const match = await getSubServiceBySlugs(branchSlug, subServiceSlug);

  if (!match) {
    notFound();
  }

  return (
    <SubServiceDetails branch={match.branch} subService={match.subService} />
  );
}