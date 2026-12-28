import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DISCIPLESHIP_ENABLED } from "../../lib/feature-flags";

export default function DiscipleshipLayout({ children }: { children: ReactNode }) {
  if (!DISCIPLESHIP_ENABLED) redirect("/the-word");
  return children;
}
