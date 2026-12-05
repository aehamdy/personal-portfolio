import type { ReactNode } from "react";
import { Suspense } from "react";

import GlobalLayout from "@/components/layout/GlobalLayout";
import { PageTransitionProvider } from "@/components/providers/PageTransitionProvider";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen">Loading...</div>}>
      <PageTransitionProvider>
        <GlobalLayout>{children}</GlobalLayout>
      </PageTransitionProvider>
    </Suspense>
  );
}
