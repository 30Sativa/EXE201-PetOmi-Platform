import { useState } from "react"

import ChatRoom from "@/components/dashboard/owner/chat/ChatRoom"
import ConversationList from "@/components/dashboard/owner/chat/ConversationList"
import { useAuth } from "@/contexts/AuthContext"
import { useChatConnection } from "@/hooks/useChat"

export default function OwnerChatPage() {
  const { user } = useAuth()
  const isConnected = useChatConnection(user?.id)
  const storageKey = `petomi:owner-chat:conversation-id:${user?.id}`

  // The visit changes with every conversation the owner opens, not when a new one gets its id: the room then stays.
  const [room, setRoom] = useState(() => ({ visit: 0, conversationId: window.localStorage.getItem(storageKey) }))

  const [chosenPetId, setChosenPetId] = useState<string | null>(null)

  const remember = (conversationId: string | null) => {
    if (conversationId) window.localStorage.setItem(storageKey, conversationId)
    else window.localStorage.removeItem(storageKey)
  }

  const handleOpen = (conversationId: string | null) => {
    if (conversationId !== null && conversationId === room.conversationId) return
    remember(conversationId)
    setRoom({ visit: room.visit + 1, conversationId })
  }

  const handleStarted = (conversationId: string) => {
    remember(conversationId)
    setRoom((current) => ({ ...current, conversationId }))
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:h-[calc(100dvh-190px)] xl:min-h-[640px] xl:grid-cols-[302px_minmax(0,1fr)]">
      <ConversationList openId={room.conversationId} onOpen={handleOpen} />
      <ChatRoom
        key={room.visit}
        conversationId={room.conversationId}
        isConnected={isConnected}
        chosenPetId={chosenPetId}
        onChoosePet={setChosenPetId}
        onStarted={handleStarted}
      />
    </div>
  )
}
