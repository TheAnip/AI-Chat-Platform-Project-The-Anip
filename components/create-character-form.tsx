"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export function CreateCharacterForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState("")
  const [tagline, setTagline] = useState("")
  const [description, setDescription] = useState("")
  const [personality, setPersonality] = useState("")
  const [greeting, setGreeting] = useState("")
  const [tags, setTags] = useState("")
  const [isPublic, setIsPublic] = useState(true)
  const [avatarUrl, setAvatarUrl] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setError("You must be signed in.")
      setIsLoading(false)
      return
    }

    const tagArray = tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)

    const { data, error: insertError } = await supabase
      .from("characters")
      .insert({
        creator_id: user.id,
        name,
        tagline: tagline || null,
        description: description || null,
        personality: personality || null,
        greeting: greeting || null,
        avatar_url: avatarUrl || null,
        tags: tagArray,
        is_public: isPublic,
      })
      .select("id")
      .single()

    if (insertError || !data) {
      setError(insertError?.message ?? "Could not create character")
      setIsLoading(false)
      return
    }

    router.push(`/character/${data.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid gap-2">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Lyra Voss" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="tagline">Tagline</Label>
        <Input
          id="tagline"
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder="Neon-blooded oracle of the Sunken Spire"
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="avatar">Avatar URL</Label>
        <Input
          id="avatar"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          placeholder="https://..."
        />
        <p className="text-xs text-muted-foreground">
          Paste any image URL. Wire up Vercel Blob for uploads when you&apos;re ready.
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Who they are, where they're from, what they want..."
          rows={4}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="personality">Personality</Label>
        <Textarea
          id="personality"
          value={personality}
          onChange={(e) => setPersonality(e.target.value)}
          placeholder="Witty, world-weary, fiercely loyal once you earn her trust."
          rows={3}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="greeting">First message</Label>
        <Textarea
          id="greeting"
          value={greeting}
          onChange={(e) => setGreeting(e.target.value)}
          placeholder="The first words they say when a stranger walks in..."
          rows={3}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="cyberpunk, oracle, mystery"
        />
        <p className="text-xs text-muted-foreground">Comma-separated. Helps people discover your character.</p>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border p-4">
        <div>
          <Label htmlFor="public" className="text-sm font-medium">
            Public character
          </Label>
          <p className="text-xs text-muted-foreground">Anyone can find and chat with them.</p>
        </div>
        <Switch id="public" checked={isPublic} onCheckedChange={setIsPublic} />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        type="submit"
        disabled={isLoading}
        className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
      >
        {isLoading ? "Forging..." : "Forge character"}
      </Button>
    </form>
  )
}
