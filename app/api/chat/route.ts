import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { Character } from "@/lib/types"

/**
 * Minimal chat endpoint.
 *
 * 1. Auth-checks the user and confirms they own the chat (RLS enforces this too).
 * 2. Persists the user's message.
 * 3. Generates an assistant reply.
 *    - If `AI_GATEWAY_API_KEY` (or any zero-config provider) is available, you can
 *      swap the placeholder below for a real `streamText` / `generateText` call
 *      from the AI SDK. We ship a friendly local stub by default so the app
 *      works out of the box without any AI keys.
 * 4. Persists the assistant message and returns it.
 */
export async function POST(req: Request) {
  try {
    const { chatId, content } = (await req.json()) as { chatId?: string; content?: string }
    if (!chatId || !content?.trim()) {
      return NextResponse.json({ error: "Missing chatId or content" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: chat } = await supabase
      .from("chats")
      .select("*, characters(*)")
      .eq("id", chatId)
      .eq("user_id", user.id)
      .maybeSingle()

    if (!chat) return NextResponse.json({ error: "Chat not found" }, { status: 404 })
    const character = chat.characters as Character

    // Persist user message
    const { error: userInsertError } = await supabase
      .from("messages")
      .insert({ chat_id: chatId, role: "user", content })
    if (userInsertError) {
      return NextResponse.json({ error: userInsertError.message }, { status: 500 })
    }

    // Generate assistant reply
    const reply = await generateReply(character, content)

    const { data: assistant, error: assistantError } = await supabase
      .from("messages")
      .insert({ chat_id: chatId, role: "assistant", content: reply })
      .select("*")
      .single()

    if (assistantError) {
      return NextResponse.json({ error: assistantError.message }, { status: 500 })
    }

    return NextResponse.json({ assistant })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 },
    )
  }
}

async function generateReply(character: Character, userMessage: string): Promise<string> {
  // ---------------------------------------------------------------------------
  // Plug in the AI SDK here once you add an AI Gateway / provider key.
  //
  // Example (after `pnpm add ai` and configuring AI_GATEWAY_API_KEY):
  //
  //   import { generateText } from "ai"
  //   const { text } = await generateText({
  //     model: "openai/gpt-5-mini",
  //     system: `You are ${character.name}. ${character.personality ?? ""}\n${character.description ?? ""}`,
  //     prompt: userMessage,
  //   })
  //   return text
  // ---------------------------------------------------------------------------

  const persona = character.personality ?? "an enigmatic figure"
  const flavor = character.tagline ?? "a being from a forgotten world"
  return [
    `*${character.name} considers your words carefully.*`,
    "",
    `"${userMessage.slice(0, 120)}..." — that's a thread worth pulling.`,
    "",
    `As ${flavor}, I'd say: tell me more. The world we're shaping together is only as deep as the questions you bring to it.`,
    "",
    `*(${persona})*`,
  ].join("\n")
}
