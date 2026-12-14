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

      <section className="w-full py-20 md:mx-auto md:max-w-(--spacing-container) md:px-6 lg:px-12">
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