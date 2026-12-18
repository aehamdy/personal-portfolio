import type { ReactNode } from "react";
import { Suspense } from "react";

import GlobalLayout from "@/components/layout/GlobalLayout";
import { PageTransitionProvider } from "@/components/providers/PageTransitionProvider";
import MinimumLoadingBoundary from "@/components/providers/MinimumLoadingBoundary";
import Preloader from "@/components/ui/Preloader";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <MinimumLoadingBoundary>
      <Suspense fallback={<Preloader />}>
        <PageTransitionProvider>
          <GlobalLayout>{children}</GlobalLayout>
        </PageTransitionProvider>
      </Suspense>
    </MinimumLoadingBoundary>
  );
}
