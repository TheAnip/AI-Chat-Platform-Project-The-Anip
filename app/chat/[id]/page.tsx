import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import type { Character, ChatMessage } from "@/lib/types"
import { ChatRoom } from "@/components/chat-room"

export const dynamic = "force-dynamic"

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: chat } = await supabase
    .from("chats")
    .select("*, characters(*)")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!chat) notFound()

  const character = chat.characters as Character

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("chat_id", id)
    .order("created_at", { ascending: true })

  return (
    <div className="flex flex-col h-svh bg-background">
      <header className="relative border-b border-border">
        <div className="absolute inset-0 backdrop-blur-xl bg-background/60" />
        <div className="relative mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Link
            href="/dashboard"
            className="rounded-lg p-2 hover:bg-secondary text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="relative h-10 w-10 rounded-full overflow-hidden bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center ring-1 ring-border">
            {character.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={character.avatar_url || "/placeholder.svg"} alt={character.name} className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-sm font-bold">{character.name.charAt(0)}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{character.name}</p>
            {character.tagline && <p className="text-xs text-muted-foreground truncate">{character.tagline}</p>}
          </div>
          <Link
            href={`/character/${character.id}`}
            className="text-xs text-muted-foreground hover:text-foreground hidden sm:inline"
          >
            View profile
          </Link>
        </div>
      </header>

      <ChatRoom
        chatId={id}
        character={character}
        initialMessages={(messages as ChatMessage[]) ?? []}
      />
    </div>
  )
}
