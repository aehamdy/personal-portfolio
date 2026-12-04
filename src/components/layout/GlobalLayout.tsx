import "server-only";

import { connection } from "next/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FooterReveal from "@/components/layout/FooterReveal";
import ContactSection from "@/features/contact/components/ContactSection";
import { ProfileProvider } from "@/features/profile/providers/ProfileProvider";
import { getProfile } from "@/features/profile/server/profile.service";
import SmoothScroll from "../animations/SmoothScroll";
import CursorDotTrail from "../ui/CursorDotTrail";
import { AnalyticsConsentProvider } from "@/features/analytics/components/AnalyticsConsentProvider";
import AnalyticsConsentBanner from "@/features/analytics/components/AnalyticsConsentBanner";
import AnalyticsTracker from "@/features/analytics/components/AnalyticsTracker";

type GlobalLayoutProps = {
  children: ReactNode;
};

export default async function GlobalLayout({ children }: GlobalLayoutProps) {
  await connection();

  const profile = await getProfile();

  if (!profile) {
    notFound();
  }

  return (
    <ProfileProvider profile={profile}>
      <SmoothScroll />

      <AnalyticsConsentProvider>
        <AnalyticsTracker />

        <div className="relative isolate">
          <Header />
          <CursorDotTrail
            color="var(--cursor-color)"
            colorInverted="var(--cursor-inverted-color)"
            size={12}
            hoverSize={40}
            borderWidth={2}
            spring={0.15}
            friction={0.5}
            trailDuration={300}
            transitionSpeed={0.15}
          />

          <FooterReveal
            footer={
              <Footer>
                <ContactSection profile={profile} />
              </Footer>
            }
          >
            {children}
          </FooterReveal>
        </div>

        <AnalyticsConsentBanner />
      </AnalyticsConsentProvider>
    </ProfileProvider>
  );
}
