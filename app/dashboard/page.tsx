import Link from "next/link"
import { redirect } from "next/navigation"
import { Plus, MessageCircle, Sparkles, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { CharacterCard } from "@/components/character-card"
import { createClient } from "@/lib/supabase/server"
import type { Character } from "@/lib/types"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, username")
    .eq("id", user.id)
    .maybeSingle()

  const { data: myCharacters } = await supabase
    .from("characters")
    .select("*")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })
    .limit(8)

  const { data: chats } = await supabase
    .from("chats")
    .select("id, title, updated_at, characters(id, name, avatar_url, tagline)")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(8)

  const displayName = profile?.display_name || profile?.username || user.email?.split("@")[0]

  return (
    <div className="min-h-svh">
      <SiteNav />

      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 md:px-8 py-10 md:py-14">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Welcome back</p>
          <h1 className="mt-2 font-display text-3xl md:text-5xl font-bold tracking-tight">
            {displayName}, your worlds await.
          </h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary">
              <Link href="/dashboard/characters/new">
                <Plus className="mr-1 h-4 w-4" /> Create character
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/explore">Browse characters</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/dashboard/profile">Edit profile</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent chats */}
        <section className="lg:col-span-2">
          <div className="flex items-end justify-between mb-5">
            <h2 className="font-display text-xl font-semibold">Recent conversations</h2>
          </div>
          {chats && chats.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {chats.map((c: any) => {
                const ch = c.characters
                return (
                  <li key={c.id}>
                    <Link
                      href={`/chat/${c.id}`}
                      className="flex items-center gap-3 rounded-xl glass p-3 hover:glow-primary transition-all"
                    >
                      <div className="h-10 w-10 rounded-lg overflow-hidden bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center ring-1 ring-border">
                        {ch?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={ch.avatar_url || "/placeholder.svg"} alt={ch.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="font-display text-sm font-bold">{ch?.name?.charAt(0) ?? "?"}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{ch?.name ?? "Unknown"}</p>
                        <p className="text-xs text-muted-foreground truncate">{c.title ?? ch?.tagline ?? ""}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="rounded-2xl glass p-8 text-center">
              <MessageCircle className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-medium">No conversations yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Pick a character and start a story.</p>
              <Button asChild className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/explore">Explore characters</Link>
              </Button>
            </div>
          )}
        </section>

        {/* My characters */}
        <section>
          <div className="flex items-end justify-between mb-5">
            <h2 className="font-display text-xl font-semibold">Your characters</h2>
          </div>
          {myCharacters && myCharacters.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {(myCharacters as Character[]).map((c) => (
                <CharacterCard key={c.id} character={c} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl glass p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-medium">No characters yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Forge your first persona in minutes.</p>
              <Button
                asChild
                className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
              >
                <Link href="/dashboard/characters/new">
                  <Plus className="mr-1 h-4 w-4" /> Create character
                </Link>
              </Button>
            </div>
          )}
        </section>
      </div>

      <SiteFooter />
    </div>
  )
}
