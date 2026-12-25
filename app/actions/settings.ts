"use server";

import { revalidatePath } from "next/cache";
import { getStateForUser, resetStateForUser } from "@/lib/demo/store";

export async function saveProfile(input: {
  fullName: string;
  username: string;
  headline: string;
  avatarUrl: string;
  publicVisible: boolean;
  notifications: boolean;
}) {
  const state = await getStateForUser();
  state.profile.fullName = input.fullName.slice(0, 80) || state.profile.fullName;
  state.profile.username =
    input.username.toLowerCase().replace(/[^a-z0-9-_]/g, "").slice(0, 32) ||
    state.profile.username;
  state.profile.headline = input.headline.slice(0, 120);
  state.profile.avatarUrl = input.avatarUrl.slice(0, 500);
  state.profile.publicVisible = input.publicVisible;
  state.profile.notifications = input.notifications;

  revalidatePath("/settings");
  revalidatePath(`/u/${state.profile.username}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteDemoAccount() {
  await resetStateForUser();
  revalidatePath("/", "layout");
  return { ok: true };
}
