"use client";

import { useEffect, useState, type ReactNode } from "react";

import Preloader from "@/components/ui/Preloader";

interface MinimumLoadingBoundaryProps {
  children: ReactNode;
  minimumDuration?: number;
}

export default function MinimumLoadingBoundary({
  children,
  minimumDuration = 1000,
}: MinimumLoadingBoundaryProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setIsLoading(false);
    }, minimumDuration);

    return () => window.clearTimeout(timeout);
  }, [minimumDuration]);

  if (isLoading) {
    return <Preloader />;
  }

  return <>{children}</>;
}
