import { createClient } from "@/lib/supabase/server"
import { SiteNavClient } from "./site-nav-client"

export async function SiteNav() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let displayName: string | null = null
  let avatarUrl: string | null = null

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, username, avatar_url")
      .eq("id", user.id)
      .maybeSingle()
    displayName = profile?.display_name || profile?.username || user.email?.split("@")[0] || "you"
    avatarUrl = profile?.avatar_url ?? null
  }

  return <SiteNavClient user={user ? { email: user.email ?? "", displayName, avatarUrl } : null} />
}
