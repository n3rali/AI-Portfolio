"use server";

import { revalidatePath } from "next/cache";
import { getStateForUser } from "@/lib/demo/store";

export async function toggleTracked(repoId: string) {
  const state = await getStateForUser();
  const repo = state.repositories.find((r) => r.id === repoId);
  if (!repo) return;
  repo.tracked = !repo.tracked;
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard");
}
