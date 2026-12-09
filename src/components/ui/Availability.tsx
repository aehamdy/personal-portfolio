import { getProfile } from "@/features/profile/server/profile.service";

export default async function Availability() {
  const profile = await getProfile();

  const isAvailable = profile?.availability.isAvailable;

  if (!isAvailable) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="relative flex items-center size-2">
        <span className="absolute inset-s-1/2 -translate-x-1/2 inline-flex size-3 bg-emerald-400 opacity-75 rounded-full animate-ping" />
        <span className="relative inline-flex size-2 bg-emerald-400 rounded-full" />
      </span>

      <span className="uppercase">Open to opportunities</span>
    </div>
  );
}
