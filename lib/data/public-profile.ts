import "server-only";
import { DEMO_USERNAME } from "@/lib/demo/dataset";
import { getDemoStateForRequest } from "@/lib/demo/store";
import type {
  DemoPortfolioProject,
  DemoProfile,
} from "@/lib/demo/types";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { mapPortfolio, type PortfolioRow } from "./mappers";

type PublicProfileRow = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  headline: string | null;
  bio: string | null;
  locale: string | null;
};

export type PublicProfileData = {
  profile: DemoProfile;
  projects: DemoPortfolioProject[];
};

/**
 * Reads a public profile. Real profiles come from the RLS-backed public views
 * (public fields only); the demo profile falls back to the labeled dataset.
 */
export async function getPublicProfile(
  username: string,
): Promise<PublicProfileData | null> {
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const { data: profileData } = await supabase
      .from("public_profiles")
      .select("*")
      .eq("username", username)
      .maybeSingle();

    if (profileData) {
      const row = profileData as PublicProfileRow;
      const { data: portfolioData } = await supabase
        .from("public_portfolio_projects")
        .select("*")
        .eq("user_id", row.id)
        .order("position", { ascending: true });

      return {
        profile: {
          username: row.username,
          fullName: row.full_name || "Developer",
          headline: row.headline ?? "",
          avatarUrl: row.avatar_url ?? "",
          bio: row.bio ?? "",
          publicVisible: true,
          notifications: false,
          githubConnected: false,
        },
        projects: ((portfolioData ?? []) as Omit<PortfolioRow, "repository_id" | "is_public">[]).map(
          (row) =>
            mapPortfolio({
              ...row,
              repository_id: null,
              is_public: true,
            }),
        ),
      };
    }

    if (username !== DEMO_USERNAME) return null;
  }

  const state = await getDemoStateForRequest();
  if (username !== state.profile.username) return null;
  return { profile: state.profile, projects: state.portfolio };
}
