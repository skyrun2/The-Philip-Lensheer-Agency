import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { LoadingScreen } from "@/components/layout/loading-screen";
import { WhatsAppFloater } from "@/components/shared/whatsapp-floater";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFloater />
      {/* <LoadingScreen /> */}
    </div>
  );
}