import Link from "next/link"
import { ArrowRight, Sparkles, Wand2, MessagesSquare, Globe2, Lock, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { CharacterCard } from "@/components/character-card"
import { createClient } from "@/lib/supabase/server"
import { SAMPLE_CHARACTERS } from "@/lib/sample-characters"
import type { Character } from "@/lib/types"

export const dynamic = "force-dynamic"

async function getFeaturedCharacters(): Promise<Character[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("characters")
    .select("*")
    .eq("is_public", true)
    .order("chat_count", { ascending: false })
    .limit(6)

  if (!data || data.length === 0) return SAMPLE_CHARACTERS
  return data as Character[]
}

export default async function HomePage() {
  const characters = await getFeaturedCharacters()

  return (
    <div className="relative min-h-svh">
      <SiteNav />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-primary/20 blur-[140px] pulse-glow" />
        <div className="absolute top-20 right-0 h-[400px] w-[400px] rounded-full bg-accent/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 md:px-8 pt-20 md:pt-32 pb-20 md:pb-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/40 backdrop-blur px-3 py-1 text-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <span className="text-muted-foreground">Now in open beta — 2,400+ worlds online</span>
            </div>

            <h1 className="mt-6 font-display text-5xl md:text-7xl font-bold tracking-tight text-balance leading-[1.05]">
              Step into{" "}
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animated-gradient">
                living worlds
              </span>
            </h1>

            <p className="mt-6 text-lg md:text-xl text-muted-foreground text-pretty leading-relaxed max-w-2xl mx-auto">
              Chat with thousands of AI characters, craft your own, and build cinematic stories that breathe.
              Dark fantasy, cyberpunk, sci-fi — you write the rules.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary group"
              >
                <Link href="/auth/sign-up">
                  Start your journey
                  <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-background/30 backdrop-blur">
                <Link href="/explore">Browse characters</Link>
              </Button>
            </div>

            <div className="mt-12 flex items-center justify-center gap-6 md:gap-10 text-xs text-muted-foreground">
              <div>
                <div className="font-display text-2xl text-foreground">2.4K+</div>
                Characters
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <div className="font-display text-2xl text-foreground">180K+</div>
                Stories told
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <div className="font-display text-2xl text-foreground">12K+</div>
                Creators
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Trending</p>
            <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold tracking-tight">
              Worlds that breathe tonight
            </h2>
          </div>
          <Link
            href="/explore"
            className="hidden md:inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {characters.slice(0, 6).map((c) => (
            <CharacterCard key={c.id} character={c} />
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Built for storytellers</p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold tracking-tight text-balance">
            Every tool you need to forge a universe
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[
            {
              icon: Wand2,
              title: "Character Forge",
              desc: "Sculpt personalities, voices, and lore. Every detail shapes how your character speaks.",
            },
            {
              icon: MessagesSquare,
              title: "Cinematic Chat",
              desc: "Streamed responses, persistent memory, scene-aware roleplay. Stories you can step into.",
            },
            {
              icon: Globe2,
              title: "Public Worlds",
              desc: "Share characters, discover yours becoming someone else's favorite story.",
            },
            {
              icon: Sparkles,
              title: "Living Lore",
              desc: "Your characters remember. Tag scenes, save arcs, return to a world that knows you.",
            },
            {
              icon: Lock,
              title: "Private by default",
              desc: "Your chats are yours. RLS-secured, privacy isn't a feature, it's the foundation.",
            },
            {
              icon: Zap,
              title: "Lightning fast",
              desc: "Edge-rendered, streaming-first. Built on Next.js, Supabase, and Vercel.",
            },
          ].map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="group relative rounded-2xl glass p-6 transition-all hover:-translate-y-1 hover:glow-primary"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary/30 to-accent/30 ring-1 ring-border">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div className="relative overflow-hidden rounded-3xl glass p-10 md:p-16 text-center">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-64 w-[80%] rounded-full bg-primary/30 blur-[100px]" />
            <div className="absolute bottom-0 right-1/4 h-48 w-48 rounded-full bg-accent/30 blur-[100px]" />
            <div className="absolute inset-0 grid-pattern opacity-50" />
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-balance">
            Your story is already waiting.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto text-pretty">
            Sign up free. Forge a character in minutes. Walk worlds that remember you.
          </p>
          <div className="mt-8 flex justify-center">
            <Button
              asChild
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary group"
            >
              <Link href="/auth/sign-up">
                Begin
                <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
