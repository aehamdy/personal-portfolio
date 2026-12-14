"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";
import MenuButton from "./navigation/MenuButton";
import ROUTES from "@/config/routes";
import FullscreenMenu from "./navigation/FullscreenMenu";
import { ActionLink } from "../ui/ActionLink";

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);

  useEffect(() => {
    if (isMenuOpen) return;

    let previousScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - previousScrollY;

      // Always show the header near the top of the page.
      if (currentScrollY < 80) {
        setIsHeaderVisible(true);
      } else if (Math.abs(scrollDifference) > 5) {
        setIsHeaderVisible(scrollDifference < 0);
      }

      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <>
      <header
        className={`fixed z-100 flex justify-between items-center w-full h-header px-8 bg-transparent backdrop-blur-md transition-transform duration-slow ease-in-out ${
          isHeaderVisible || isMenuOpen ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <ActionLink
          href={`${ROUTES.home}`}
          aria-label="Go to homepage"
          variant="none"
        >
          <Logo />
        </ActionLink>

        <MenuButton
          isOpen={isMenuOpen}
          onClick={() => setIsMenuOpen((previous) => !previous)}
        />
      </header>

      <FullscreenMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
    </>
  );
}

export default Header;
