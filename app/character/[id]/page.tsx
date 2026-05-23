import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, MessageCircle, Sparkles, User as UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { createClient } from "@/lib/supabase/server"
import { SAMPLE_CHARACTERS } from "@/lib/sample-characters"
import type { Character } from "@/lib/types"
import { startChatAction } from "./actions"

export const dynamic = "force-dynamic"

async function getCharacter(id: string): Promise<Character | null> {
  if (id.startsWith("sample-")) {
    return SAMPLE_CHARACTERS.find((c) => c.id === id) ?? null
  }
  const supabase = await createClient()
  const { data } = await supabase.from("characters").select("*").eq("id", id).maybeSingle()
  return (data as Character) ?? null
}

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const character = await getCharacter(id)
  if (!character) notFound()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let creatorName: string | null = null
  if (character.creator_id !== "system") {
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, username")
      .eq("id", character.creator_id)
      .maybeSingle()
    creatorName = profile?.display_name || profile?.username || null
  } else {
    creatorName = "Aetherix"
  }

  return (
    <div className="min-h-svh">
      <SiteNav />

      <div className="mx-auto max-w-5xl px-4 md:px-8 py-8 md:py-12">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to explore
        </Link>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-[320px,1fr] gap-8">
          {/* Avatar */}
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden glass">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-accent/30 to-primary/30" />
            <div className="absolute inset-0 grid-pattern opacity-40" />
            {character.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={character.avatar_url || "/placeholder.svg"}
                alt={character.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display text-9xl font-bold text-foreground/30 select-none">
                  {character.name.charAt(0)}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
          </div>

          {/* Info */}
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Character</p>
            <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold tracking-tight text-balance">
              {character.name}
            </h1>
            {character.tagline && (
              <p className="mt-3 text-lg text-muted-foreground text-pretty">{character.tagline}</p>
            )}

            <div className="mt-5 flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4 text-primary" />
                <span className="font-mono">{character.chat_count.toLocaleString()}</span> chats
              </div>
              {creatorName && (
                <div className="flex items-center gap-1.5">
                  <UserIcon className="h-4 w-4" /> by {creatorName}
                </div>
              )}
            </div>

            {character.tags && character.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {character.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs uppercase tracking-wider text-muted-foreground border border-border"
                  >
                    <Sparkles className="h-3 w-3" />
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              {user ? (
                <form action={startChatAction}>
                  <input type="hidden" name="character_id" value={character.id} />
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
                  >
                    Start chat
                  </Button>
                </form>
              ) : (
                <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary">
                  <Link href="/auth/login">Sign in to chat</Link>
                </Button>
              )}
              <Button asChild variant="outline" size="lg">
                <Link href="/explore">Explore more</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {character.description && (
            <section className="rounded-2xl glass p-6">
              <h2 className="font-display text-lg font-semibold">About</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {character.description}
              </p>
            </section>
          )}
          {character.personality && (
            <section className="rounded-2xl glass p-6">
              <h2 className="font-display text-lg font-semibold">Personality</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {character.personality}
              </p>
            </section>
          )}
          {character.greeting && (
            <section className="rounded-2xl glass p-6 md:col-span-2">
              <h2 className="font-display text-lg font-semibold">First words</h2>
              <blockquote className="mt-3 border-l-2 border-primary pl-4 text-sm italic leading-relaxed text-foreground/90">
                {character.greeting}
              </blockquote>
            </section>
          )}
        </div>
      </div>

      <SiteFooter />
    </div>
  )
}
