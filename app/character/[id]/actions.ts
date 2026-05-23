"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SAMPLE_CHARACTERS } from "@/lib/sample-characters"

export async function startChatAction(formData: FormData) {
  const characterId = formData.get("character_id") as string
  if (!characterId) return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Sample characters live only in code — guide users to explore real ones.
  if (characterId.startsWith("sample-")) {
    const sample = SAMPLE_CHARACTERS.find((c) => c.id === characterId)
    if (!sample) redirect("/explore")
    redirect(`/character/${characterId}?demo=1`)
  }

  const { data: chat, error } = await supabase
    .from("chats")
    .insert({
      user_id: user.id,
      character_id: characterId,
      title: "New conversation",
    })
    .select("id")
    .single()

  if (error || !chat) {
    redirect(`/character/${characterId}?error=1`)
  }

  redirect(`/chat/${chat.id}`)
}
