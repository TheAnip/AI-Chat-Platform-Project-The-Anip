import Link from "next/link"
import { MessageCircle, Sparkles } from "lucide-react"
import type { Character } from "@/lib/types"
import { cn } from "@/lib/utils"

function formatChats(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

function gradientFor(seed: string) {
  const palettes = [
    "from-cyan-500/30 via-violet-500/30 to-fuchsia-500/30",
    "from-violet-600/30 via-indigo-500/30 to-cyan-400/30",
    "from-fuchsia-500/30 via-rose-500/30 to-amber-400/30",
    "from-emerald-400/30 via-cyan-500/30 to-blue-500/30",
    "from-amber-400/30 via-rose-500/30 to-violet-600/30",
    "from-sky-400/30 via-violet-500/30 to-pink-500/30",
  ]
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0
  return palettes[Math.abs(hash) % palettes.length]
}

export function CharacterCard({
  character,
  href,
  className,
}: {
  character: Character
  href?: string
  className?: string
}) {
  const link = href ?? `/character/${character.id}`
  const gradient = gradientFor(character.id + character.name)
  const initial = character.name.charAt(0).toUpperCase()

  return (
    <Link
      href={link}
      className={cn(
        "group relative overflow-hidden rounded-2xl glass transition-all",
        "hover:-translate-y-1 hover:glow-primary",
        className,
      )}
    >
      <div className={cn("relative aspect-[4/5] w-full bg-gradient-to-br", gradient)}>
        {character.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={character.avatar_url || "/placeholder.svg"}
            alt={character.name}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display text-7xl font-bold text-foreground/40 select-none">{initial}</span>
          </div>
        )}
        <div className="absolute inset-0 grid-pattern opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

        <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-background/70 backdrop-blur px-2 py-1 text-xs">
          <MessageCircle className="h-3 w-3 text-primary" />
          <span className="font-mono">{formatChats(character.chat_count)}</span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-display text-lg font-semibold leading-tight text-balance">{character.name}</h3>
          {character.tagline && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2 text-pretty">{character.tagline}</p>
          )}
        </div>
      </div>

      {character.tags && character.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 py-3 border-t border-border">
          {character.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              <Sparkles className="h-2.5 w-2.5" />
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  )
}
