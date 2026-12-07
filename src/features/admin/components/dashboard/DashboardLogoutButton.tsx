"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Icon } from "@/components/ui/icon";

export default function DashboardLogoutButton() {
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/admin/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!response.ok) {
        const result: unknown = await response.json().catch(() => null);

        const errorMessage =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Unable to sign out. Please try again.";

        throw new Error(errorMessage);
      }

      router.replace("/dashboard/login");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while signing out.",
      );
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="relative flex items-center">
      {error && (
        <span
          role="alert"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-red-500/20 bg-background p-3 text-xs text-red-500 shadow-lg"
        >
          {error}
        </span>
      )}

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted transition hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        <Icon name="logout" size="sm" />
        <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
      </button>
    </div>
  );
}
