"use client";

import {
  EditorialStageShowcase,
  type EditorialHeadlineLine,
  type EditorialStageSlide,
} from "@/components/shared/editorial-stage-showcase";
import { SystemsTactileStage } from "./systems-tactile-stage";

const SYSTEMS_HEADLINE_LINES: readonly EditorialHeadlineLine[] = [
  "AI FEATURES",
  "DON'T SCALE ON",
  "FRAGILE PROMPTS",
  { text: "ALONE — THEY", isMuted: true },
  "BELONG INSIDE",
  "YOUR CORE STACK",
];

const SYSTEMS_CAPABILITY_SLIDES: readonly EditorialStageSlide[] = [
  {
    index: "01",
    label: "Deterministic Guardrails",
    heading: "Wrapper features break under real production traffic.",
    body: "Bolting a raw API call onto an interface creates latency spikes, hallucinations, and unpredictable token spend. We architect resilient AI subsystems with deterministic JSON schemas, strict guardrails, and graceful fallbacks.",
  },
  {
    index: "02",
    label: "RAG & Agentic Workflows",
    heading: "Semantic search, RAG pipelines, and intelligent app workflows.",
    body: "We embed intelligence directly into your web and mobile products: hybrid vector retrieval over private company knowledge, automated document extraction, and multi-step agentic tool execution.",
  },
  {
    index: "03",
    label: "Model Routing & Telemetry",
    heading: "Model routing, latency tuning, and observability built in.",
    body: "From dynamically routing requests across frontier and distilled edge models to caching frequent embeddings and tracking live evaluation telemetry, we keep your AI layer fast, auditable, and cost-efficient at scale.",
  },
  {
    index: "04",
    label: "Enterprise Integration",
    heading: "Native connectors across your existing databases, auth, and APIs.",
    body: "We wire AI capabilities directly into your permissions model, Postgres/vector stores, and background job queues—so intelligence executes real product actions safely inside your existing stack.",
  },
];

export function AutomateSystemsSection() {
  return (
    <EditorialStageShowcase
      ariaLabel="AI Systems for Apps With The Philip Lensheer Agency"
      eyebrow="03 · AI Systems for Apps · Partner With TPLA"
      headlineLines={SYSTEMS_HEADLINE_LINES}
      stage={<SystemsTactileStage />}
      subheading="Production AI infrastructure embedded natively inside your app."
      subEyebrow="Production Intelligence · TPLA"
      slides={SYSTEMS_CAPABILITY_SLIDES}
      slidesAriaLabel="TPLA AI Systems for Apps Pillars"
      ctaPrompt="Ready to engineer AI capabilities into your product?"
      ctaLabel="Architect App AI Systems"
      ctaHref="/contact?branch=automate&track=app-ai-systems"
      tone="dark"
    />
  );
}