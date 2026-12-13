"use client";
// import { type ChangeEvent, useCallback, useState } from "react";

const SectionNoise = () => {
  //   const [opacity, setOpacity] = useState(0.05);
  const opacity = 0.05;

  //   const handleOpacityChange = useCallback(
  //     (event: ChangeEvent<HTMLInputElement>) => {
  //       setOpacity(Number.parseFloat(event.target.value));
  //     },
  //     [],
  //   );

  return (
    <>
      <div
        className="absolute top-0 inset-s-0 w-full h-full content-[''] z-10 pointer-events-none bg-[url('/noise.gif')]"
        style={{ opacity: opacity }}
      />
      <section className="font-semibold 2xl:h-112.5 sm:h-112.5 h-100 bg-linear-to-t dark:to-neutral-950 dark:from-neutral-950 to-[#dadada] from-[#ebebeb] flex flex-col items-center justify-center text-foreground">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-size-[35px_34px] mask-[radial-gradient(ellipse_60%_50%_at_50%_30%,#000_70%,transparent_100%)]" />
      </section>
    </>
  );
};
export default SectionNoise;
