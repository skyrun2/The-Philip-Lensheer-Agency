import {
  fetchCmsServiceBranches,
  type CmsBentoSlotPayload,
  type CmsServiceBranchPayload,
} from "@/features/cms";
import type {
  BentoSlot,
  ServiceBranch,
  SubService,
} from "../types/service-types";

function mapCmsBentoSlot(slotPayload: CmsBentoSlotPayload): BentoSlot {
  if (slotPayload.kind === "live") {
    return {
      id: slotPayload.id,
      kind: "live",
      presetKey: slotPayload.preset_key,
      label: slotPayload.label,
    };
  }

  if (slotPayload.kind === "cascade") {
    return {
      id: slotPayload.id,
      kind: "cascade",
      items: slotPayload.items.map((item) => ({
        url: item.url,
        alt: item.alt,
        caption: item.caption,
        isVideo: item.is_video,
      })),
    };
  }

  return {
    id: slotPayload.id,
    kind: "single",
    asset: {
      url: slotPayload.asset.url,
      alt: slotPayload.asset.alt,
      caption: slotPayload.asset.caption,
      isVideo: slotPayload.asset.is_video,
    },
  };
}

function mapCmsServiceBranch(payload: CmsServiceBranchPayload): ServiceBranch {
  return {
    id: payload.id,
    slug: payload.slug,
    indexNumber: payload.index_number,
    title: payload.title,
    tagline: payload.tagline,
    overview: payload.overview,
    bentoSlots: (payload.bento_slots ?? []).map(mapCmsBentoSlot),
    subServices: payload.sub_services.map((subPayload) => ({
      id: subPayload.id,
      slug: subPayload.slug,
      title: subPayload.title,
      summary: subPayload.summary,
      deliverables: subPayload.deliverables,
      bodySections: subPayload.body_sections,
    })),
  };
}

export async function getServiceBranches(): Promise<ServiceBranch[]> {
  const payloads = await fetchCmsServiceBranches();
  return payloads.map(mapCmsServiceBranch);
}

export async function getServiceBranchBySlug(
  branchSlug: string,
): Promise<ServiceBranch | null> {
  const branches = await getServiceBranches();
  return branches.find((branch) => branch.slug === branchSlug) ?? null;
}

export async function getSubServiceBySlugs(
  branchSlug: string,
  subServiceSlug: string,
): Promise<{ branch: ServiceBranch; subService: SubService } | null> {
  const branch = await getServiceBranchBySlug(branchSlug);
  if (!branch) {
    return null;
  }

  const subService =
    branch.subServices.find((item) => item.slug === subServiceSlug) ?? null;

  if (!subService) {
    return null;
  }

  return { branch, subService };
}