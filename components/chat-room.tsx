"use client"

import { useEffect, useRef, useState } from "react"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { Character, ChatMessage } from "@/lib/types"
import { cn } from "@/lib/utils"

export function ChatRoom({
  chatId,
  character,
  initialMessages,
}: {
  chatId: string
  character: Character
  initialMessages: ChatMessage[]
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (initialMessages.length === 0 && character.greeting) {
      return [
        {
          id: "greeting",
          chat_id: chatId,
          role: "assistant",
          content: character.greeting,
          created_at: new Date().toISOString(),
        },
      ]
    }
    return initialMessages
  })
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if (!text || isSending) return

    const optimisticUser: ChatMessage = {
      id: `tmp-${Date.now()}`,
      chat_id: chatId,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    }
    setMessages((m) => [...m, optimisticUser])
    setInput("")
    setIsSending(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, content: text }),
      })
      const data = await res.json()
      if (data?.assistant) {
        setMessages((m) => [...m, data.assistant])
      } else if (data?.error) {
        setMessages((m) => [
          ...m,
          {
            id: `err-${Date.now()}`,
            chat_id: chatId,
            role: "assistant",
            content: `(The connection to ${character.name} flickered: ${data.error})`,
            created_at: new Date().toISOString(),
          },
        ])
      }
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          id: `err-${Date.now()}`,
          chat_id: chatId,
          role: "assistant",
          content: "(The signal was lost. Try again.)",
          created_at: new Date().toISOString(),
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-4">
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} character={character} />
          ))}
          {isSending && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground pl-12">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span>{character.name} is thinking...</span>
            </div>
          )}
        </div>
      </div>

      <footer className="border-t border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="relative rounded-2xl glass focus-within:glow-primary transition-all">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
              placeholder={`Whisper to ${character.name}...`}
              rows={1}
              className="min-h-[56px] resize-none border-0 bg-transparent pr-14 focus-visible:ring-0"
            />
            <Button
              size="icon"
              onClick={send}
              disabled={!input.trim() || isSending}
              className="absolute right-2 bottom-2 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Aetherix can imagine wildly. Verify anything that matters.
          </p>
        </div>
      </footer>
    </>
  )
}

function MessageBubble({ message, character }: { message: ChatMessage; character: Character }) {
  const isUser = message.role === "user"
  return (
    <div className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center ring-1 ring-border overflow-hidden">
          {character.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={character.avatar_url || "/placeholder.svg"} alt={character.name} className="h-full w-full object-cover" />
          ) : (
            <span className="font-display text-xs font-bold">{character.name.charAt(0)}</span>
          )}
        </div>
      )}
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-br-md"
            : "glass rounded-bl-md text-foreground",
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  )
}
