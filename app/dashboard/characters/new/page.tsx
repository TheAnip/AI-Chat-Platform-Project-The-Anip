import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { CreateCharacterForm } from "@/components/create-character-form"
import { createClient } from "@/lib/supabase/server"

export default async function NewCharacterPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  return (
    <div className="min-h-svh">
      <SiteNav />

      <div className="mx-auto max-w-3xl px-4 md:px-8 py-8 md:py-12">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>

        <div className="mt-6">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Forge</p>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold tracking-tight">Create a character</h1>
          <p className="mt-2 text-muted-foreground">Sculpt a soul. Every word shapes how they speak.</p>
        </div>

        <div className="mt-8 rounded-2xl glass p-6 md:p-8">
          <CreateCharacterForm />
        </div>
      </div>
    </div>
  )
}
