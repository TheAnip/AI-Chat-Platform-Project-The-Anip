"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

export function ProfileForm({
  email,
  initial,
}: {
  email: string
  initial: { username: string; display_name: string; bio: string; avatar_url: string }
}) {
  const router = useRouter()
  const [username, setUsername] = useState(initial.username)
  const [displayName, setDisplayName] = useState(initial.display_name)
  const [bio, setBio] = useState(initial.bio)
  const [avatarUrl, setAvatarUrl] = useState(initial.avatar_url)
  const [status, setStatus] = useState<{ ok?: boolean; msg: string } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setStatus(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setStatus({ ok: false, msg: "Not signed in" })
      setIsLoading(false)
      return
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        username: username || null,
        display_name: displayName || null,
        bio: bio || null,
        avatar_url: avatarUrl || null,
      })
      .eq("id", user.id)

    setIsLoading(false)
    if (error) {
      setStatus({ ok: false, msg: error.message })
      return
    }
    setStatus({ ok: true, msg: "Saved" })
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid gap-2">
        <Label>Email</Label>
        <Input value={email} disabled className="opacity-60" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="display_name">Display name</Label>
        <Input id="display_name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="avatar_url">Avatar URL</Label>
        <Input id="avatar_url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
      </div>

      {status && (
        <p className={status.ok ? "text-sm text-primary" : "text-sm text-destructive"}>{status.msg}</p>
      )}

      <Button
        type="submit"
        disabled={isLoading}
        className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
      >
        {isLoading ? "Saving..." : "Save changes"}
      </Button>
    </form>
  )
}
