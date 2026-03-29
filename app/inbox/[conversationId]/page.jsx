'use client'

import { Button } from '@/components/ui/button'
import axios from 'axios'
import { ArrowRight, SendHorizontal } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

function formatTime(value) {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value))
  } catch {
    return ''
  }
}

export default function InboxConversationPage({ params }) {
  const { conversationId } = params
  const { data: session, status } = useSession()
  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const messagesContainerRef = useRef(null)
  const shouldScrollToBottomRef = useRef(false)

  const scrollToBottom = (behavior = 'smooth') => {
    const container = messagesContainerRef.current

    if (!container) {
      return
    }

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    })
  }

  const loadConversation = async ({ scrollToLatest = false } = {}) => {
    try {
      const response = await axios.get(`/api/chat/conversation/${conversationId}/messages`)
      setConversation(response.data?.conversation || null)
      shouldScrollToBottomRef.current = scrollToLatest
      setMessages(Array.isArray(response.data?.messages) ? response.data.messages : [])
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در دریافت گفتگو')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!session?.user?.admin) {
      if (status !== 'loading') {
        setIsLoading(false)
      }
      return
    }

    loadConversation({ scrollToLatest: true })
  }, [conversationId, session, status])

  useEffect(() => {
    if (!session?.user?.admin || !conversationId) {
      return
    }

    const interval = setInterval(() => {
      loadConversation()
    }, 4000)

    return () => clearInterval(interval)
  }, [conversationId, session?.user?.admin])

  useEffect(() => {
    if (shouldScrollToBottomRef.current) {
      scrollToBottom(messages.length > 0 ? 'smooth' : 'auto')
      shouldScrollToBottomRef.current = false
    }
  }, [messages])

  const handleSend = async (event) => {
    event.preventDefault()

    if (!draft.trim() || isSending) {
      return
    }

    try {
      setIsSending(true)
      shouldScrollToBottomRef.current = true
      const response = await axios.post(`/api/chat/conversation/${conversationId}/messages`, {
        text: draft.trim(),
      })
      setMessages((prev) => [...prev, response.data.message])
      setDraft('')
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در ارسال پیام')
    } finally {
      setIsSending(false)
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center font-nian">
        در حال بارگذاری...
      </div>
    )
  }

  if (!session?.user?.admin) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 font-nian">
        <div className="rounded-3xl border border-black/10 bg-white px-8 py-10 text-center shadow-xl">
          <p className="text-lg text-black/70">این بخش فقط برای مدیران قابل دسترسی است.</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-gray-50 px-4 py-8 font-nian sm:px-8 lg:px-16"
      dir="rtl"
    >
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-black/10 bg-black px-6 py-5 text-white">
          <div>
            <p className="text-sm text-white/60">گفتگو با مشتری</p>
            <h1 className="mt-1 text-2xl font-black">{conversation?.user?.name || 'کاربر'}</h1>
            <p className="mt-1 text-sm text-white/60">{conversation?.user?.email || ''}</p>
          </div>
          <Link
            href="/inbox"
            className="inline-flex items-center gap-2 text-sm text-white/80 transition hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت به صندوق
          </Link>
        </div>

        <div
          ref={messagesContainerRef}
          className="h-[65vh] space-y-4 overflow-y-auto bg-neutral-50 px-4 py-5 sm:px-6"
        >
          {messages.map((message) => {
            const isAdminMessage = message.senderRole === 'admin'

            return (
              <div
                key={message._id}
                className={`flex ${isAdminMessage ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-3xl px-4 py-3 ${
                    isAdminMessage ? 'bg-black text-white' : 'bg-white text-black shadow-sm'
                  }`}
                >
                  <p className="text-base leading-8">{message.text}</p>
                  <p
                    className={`mt-2 text-[11px] ${isAdminMessage ? 'text-white/70' : 'text-black/40'}`}
                  >
                    {formatTime(message.createdAt)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <form
          onSubmit={handleSend}
          className="border-t border-black/10 bg-white p-4"
        >
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              disabled={!draft.trim() || isSending}
              className="h-12 w-12 rounded-full bg-black text-white hover:bg-black/90"
            >
              <SendHorizontal className="h-5 w-5" />
            </Button>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="پاسخ خود را برای مشتری بنویسید..."
              className="h-12 flex-1 rounded-full border border-black/10 px-5 text-right outline-none transition focus:border-black"
            />
          </div>
        </form>
      </div>
    </div>
  )
}
