import { Suspense } from "react"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { CharacterCard } from "@/components/character-card"
import { createClient } from "@/lib/supabase/server"
import { SAMPLE_CHARACTERS } from "@/lib/sample-characters"
import type { Character } from "@/lib/types"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export const dynamic = "force-dynamic"

async function getCharacters(query?: string, tag?: string): Promise<Character[]> {
  const supabase = await createClient()
  let q = supabase.from("characters").select("*").eq("is_public", true).order("chat_count", { ascending: false })

  if (query) q = q.ilike("name", `%${query}%`)
  if (tag) q = q.contains("tags", [tag])

  const { data } = await q.limit(60)
  if (!data || data.length === 0) {
    let list = SAMPLE_CHARACTERS
    if (query) list = list.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    if (tag) list = list.filter((c) => c.tags.includes(tag))
    return list
  }
  return data as Character[]
}

const TAGS = ["fantasy", "cyberpunk", "sci-fi", "mystery", "noir", "ai", "knight", "mage", "witch", "adventure"]

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string }>
}) {
  const { q, tag } = await searchParams
  const characters = await getCharacters(q, tag)

  return (
    <div className="min-h-svh">
      <SiteNav />

      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 md:px-8 py-12 md:py-20">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Explore</p>
          <h1 className="mt-2 font-display text-4xl md:text-6xl font-bold tracking-tight text-balance">
            Discover the multiverse.
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground text-pretty">
            Wander through worlds crafted by storytellers like you. Pick a character — start a story.
          </p>

          <form className="mt-8 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                name="q"
                defaultValue={q ?? ""}
                placeholder="Search by name, vibe, world..."
                className="pl-10 h-12 bg-secondary/40 border-border backdrop-blur"
              />
            </div>
          </form>

          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href="/explore"
              className={`rounded-full px-3 py-1 text-xs border transition-colors ${
                !tag
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              All
            </a>
            {TAGS.map((t) => (
              <a
                key={t}
                href={`/explore?tag=${t}`}
                className={`rounded-full px-3 py-1 text-xs border transition-colors ${
                  tag === t
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                #{t}
              </a>
            ))}
          </div>
        </div>
      </section>

      <Suspense>
        <section className="mx-auto max-w-7xl px-4 md:px-8 py-12">
          {characters.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">No characters found. Try another search.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {characters.map((c) => (
                <CharacterCard key={c.id} character={c} />
              ))}
            </div>
          )}
        </section>
      </Suspense>

      <SiteFooter />
    </div>
  )
}
