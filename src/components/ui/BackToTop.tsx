"use client";

import { Icon } from "./icon";

function BackToTop() {
  function handleBackToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <button
      type="button"
      onClick={handleBackToTop}
      aria-label="Back to top"
      className="group flex items-center gap-2 uppercase hover:text-accent transition-colors cursor-pointer"
    >
      <span className="">Back to top</span>
      <Icon
        name="arrow-up"
        className="group-hover:-translate-y-1 transition-transform duration-normal"
      />
    </button>
  );
}

export default BackToTop;
