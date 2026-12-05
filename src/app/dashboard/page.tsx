import ROUTES from "@/config/routes";
import { redirect } from "next/navigation";

export default function DashboardPage() {
  redirect(ROUTES.overview);
}
