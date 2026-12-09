import type { Profile } from "@/features/profile/types/profile.types";
import Nav from "@/components/layout/Nav";
import { ActionLink } from "@/components/ui/ActionLink";
import ROUTES from "@/config/routes";
import SocialLinks from "@/components/ui/SocialLinks";
import Availability from "@/components/ui/Availability";
import LocalTime from "@/components/ui/LocalTime";
import PrivacySettingsButton from "@/components/ui/PrivacySettingsButton";
import BackToTop from "@/components/ui/BackToTop";

type ContactSectionProps = {
  profile: Profile;
};

function ContactSection({ profile }: ContactSectionProps) {
  return (
    <section className="flex flex-col justify-between h-[95dvh] lg:h-dvh pt-10 lg:pt-14 lg:px-10">
      <div className="flex flex-col justify-center items-center gap-10 md:gap-8 lg:gap-20 h-full">
        <h2 className="font-display font-bold uppercase text-5xl sm:text-6xl md:text-7xl lg:text-7xl leading-[0.95] tracking-wide">
          Have a project in mind?
        </h2>

        <div className="flex flex-col items-center gap-10 lg:gap-10 pb-6 lg:pb-0">
          <div className="relative">
            <h2 className="font-display font-bold uppercase text-center text-[30vh] md:text-[40vh] lg:text-[65vh] text-accent leading-65 md:leading-85 lg:leading-[0.70] tracking-wide lg:tracking-normal">
              Let&apos;s Talk
            </h2>

            <div className="absolute top-1/2 inset-s-1/2 translate-y-[-65%] -translate-x-1/2">
              <ActionLink
                href={ROUTES.contact}
                label="CONTACT"
                variant="huge"
                size="huge"
                analyticsId="contact"
              />
            </div>
          </div>

          <Nav />
        </div>
      </div>

      {/* Bottom footer */}
      <footer className="border-t">
        <div className="flex flex-row items-center justify-between flex-wrap gap-5 py-5 lg:py-4 font-body uppercase text-[10px] sm:text-xs text-[#8f8a82]">
          <Availability />

          {/* Social links */}
          <SocialLinks
            links={profile.socialLinks}
            className="flex items-center gap-3"
            linkClassName="transition-colors hover:text-accent"
          />

          {/* Local time */}
          <LocalTime />

          {/* Footer actions */}
          <PrivacySettingsButton />

          <BackToTop />
        </div>
      </footer>
    </section>
  );
}

export default ContactSection;
