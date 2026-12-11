import { notFound } from "next/navigation";
import {
  getServiceBranchBySlug,
  ServiceBranchDetails,
} from "@/features/services";

interface ServiceBranchPageProps {
  params: Promise<{ branchSlug: string }>;
}

export default async function ServiceBranchPage({
  params,
}: ServiceBranchPageProps) {
  const { branchSlug } = await params;
  const branch = await getServiceBranchBySlug(branchSlug);

  if (!branch) {
    notFound();
  }

  return <ServiceBranchDetails branch={branch} />;
}