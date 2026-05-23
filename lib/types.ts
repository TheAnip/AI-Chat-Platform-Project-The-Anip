export type Character = {
  id: string
  name: string
  tagline: string | null
  description: string | null
  personality: string | null
  greeting: string | null
  avatar_url: string | null
  tags: string[]
  is_public: boolean
  chat_count: number
  creator_id: string
  created_at: string
  updated_at: string
}

export type Profile = {
  id: string
  username: string | null
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
}

export type ChatMessage = {
  id: string
  chat_id: string
  role: "user" | "assistant" | "system"
  content: string
  created_at: string
}
