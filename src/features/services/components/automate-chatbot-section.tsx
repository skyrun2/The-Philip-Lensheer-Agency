"use client";

import { StickyEditorialShowcase } from "@/components/shared/sticky-editorial-showcase";
import { ChatbotHeadCanvas } from "./chatbot-head-canvas";

const CHATBOT_CHAPTERS = [
  {
    index: "01",
    heading: "Static FAQ bots frustrate high-intent buyers and drop leads.",
    body: "Scripted decision trees break the moment a customer asks a nuanced question. We engineer context-aware AI concierges trained on your live catalog, policies, and brand tone—delivering accurate answers on the first turn.",
  },
  {
    index: "02",
    heading: "Connected directly to your CRM, booking calendar, and orders.",
    body: "More than a chat bubble, your agent takes real operational action: qualifying inbound leads, scheduling discovery calls, tracking live shipments, and escalating edge cases to your team with full conversation context.",
  },
  {
    index: "03",
    heading: "24/7 omnichannel presence across web, WhatsApp, and Instagram.",
    body: "Deploy one unified intelligence layer everywhere your customers reach out—maintaining sub-second response times, multilingual fluency, and measurable conversion lift around the clock.",
  },
] as const;

export function AutomateChatbotSection() {
  return (
    <StickyEditorialShowcase
      ariaLabel="AI Chatbot Service With The Philip Lensheer Agency"
      eyebrow="02 · AI Chatbot Service · Autonomous Concierges"
      heading="Always-on conversational agents that qualify, assist, and convert."
      lead="We design and deploy custom-trained AI chatbots integrated with your knowledge base, booking stack, and CRM—turning every visitor interaction into guided momentum."
      chapters={CHATBOT_CHAPTERS}
      ctaPrompt="Ready to launch a custom AI concierge on your site or channels?"
      ctaLabel="Deploy an AI Chatbot"
      ctaHref="/contact?branch=automate&track=ai-chatbot"
      desktopVisualSide="right"
      mobileLayout="hidden"
      renderVisual={() => <ChatbotHeadCanvas className="h-full w-full" />}
    />
  );
}