import type { ServiceBranch } from "../types/service-types";
import { BranchOperationsSlider } from "./branch-operations-slider";
import { ServicesHero } from "./services-hero";

interface ServiceOverviewProps {
  branches: ServiceBranch[];
}

export function ServiceOverview({ branches }: ServiceOverviewProps) {
  return (
    <>
      <ServicesHero />

      <section className="mx-auto max-w-(--spacing-container) px-6 py-20 lg:px-12">
        <div className="divide-y divide-border">
          {branches.map((branch, index) => (
            <BranchOperationsSlider
              key={branch.id}
              branch={branch}
              initialDelayMs={index * 1100}
            />
          ))}
        </div>
      </section>
    </>
  );
}