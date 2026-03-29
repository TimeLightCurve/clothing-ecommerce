'use client'

import { Button } from '@/components/ui/button'
import axios from 'axios'
import { MessageCircle, SendHorizontal, X } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'

function formatMessageTime(value) {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value))
  } catch {
    return ''
  }
}

export default function CustomerServiceChat() {
  const { data: session, status } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [isLoading, setIsLoading] = useState(false)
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

  const canChat = Boolean(session?.user && !session.user.admin)

  const loadConversation = async ({ createIfMissing = false, scrollToLatest = false } = {}) => {
    if (!canChat) {
      return
    }

    try {
      setIsLoading(true)
      const conversationResponse = createIfMissing
        ? await axios.post('/api/chat/conversation')
        : await axios.get('/api/chat/conversation')

      const activeConversation = conversationResponse.data?.conversation
      setConversation(activeConversation || null)

      if (activeConversation?._id) {
        const messagesResponse = await axios.get(
          `/api/chat/conversation/${activeConversation._id}/messages`,
        )
        shouldScrollToBottomRef.current = scrollToLatest
        setMessages(
          Array.isArray(messagesResponse.data?.messages) ? messagesResponse.data.messages : [],
        )
      } else {
        setMessages([])
      }
    } catch (error) {
      if (error.response?.status !== 401) {
        toast.error('خطا در دریافت گفتگو')
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!isOpen || !canChat) {
      return
    }

    loadConversation({ createIfMissing: true, scrollToLatest: true })
  }, [isOpen, canChat])

  useEffect(() => {
    if (!isOpen || !conversation?._id || !canChat) {
      return
    }

    const interval = setInterval(() => {
      loadConversation()
    }, 5000)

    return () => clearInterval(interval)
  }, [isOpen, conversation?._id, canChat])

  useEffect(() => {
    if (shouldScrollToBottomRef.current) {
      scrollToBottom(messages.length > 0 ? 'smooth' : 'auto')
      shouldScrollToBottomRef.current = false
    }
  }, [messages])

  const headerText = useMemo(() => {
    if (status === 'loading') {
      return 'در حال آماده‌سازی...'
    }
    if (!session?.user) {
      return 'برای شروع گفتگو وارد شوید'
    }
    return 'پشتیبانی مشتریان'
  }, [session?.user, status])

  const handleSend = async (event) => {
    event.preventDefault()

    const text = draft.trim()

    if (!text || !conversation?._id || isSending) {
      return
    }

    try {
      setIsSending(true)
      shouldScrollToBottomRef.current = true
      const response = await axios.post(`/api/chat/conversation/${conversation._id}/messages`, {
        text,
      })
      setMessages((prev) => [...prev, response.data.message])
      setDraft('')
    } catch (error) {
      toast.error(error.response?.data?.error || 'خطا در ارسال پیام')
    } finally {
      setIsSending(false)
    }
  }

  if (session?.user?.admin) {
    return null
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-2xl transition-transform hover:scale-105"
        aria-label="پشتیبانی مشتریان"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-5 z-[70] flex h-[min(36rem,70vh)] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-black/10 bg-white shadow-2xl">
          <div className="border-b border-black/10 bg-black px-5 py-4 text-right text-white">
            <h2 className="text-xl font-black font-nian">{headerText}</h2>
            <p className="mt-1 text-sm text-white/70 font-nian">
              پاسخ‌ها به صورت دوره‌ای به‌روزرسانی می‌شوند.
            </p>
          </div>

          {!session?.user ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center font-nian">
              <p className="text-base text-black/70">
                برای ارسال پیام به پشتیبانی، ابتدا وارد حساب کاربری خود شوید.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full bg-black px-5 py-2 text-white"
                onClick={() => setIsOpen(false)}
              >
                ورود به حساب
              </Link>
            </div>
          ) : (
            <>
              <div
                ref={messagesContainerRef}
                className="flex-1 space-y-4 overflow-y-auto bg-neutral-50 px-4 py-4 text-right font-nian"
              >
                {isLoading && messages.length === 0 && (
                  <p className="text-sm text-black/50">در حال بارگذاری گفتگو...</p>
                )}

                {!isLoading && messages.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-black/10 bg-white px-4 py-5 text-sm text-black/60">
                    پیام خود را بنویسید تا تیم پشتیبانی پاسخ دهد.
                  </div>
                )}

                {messages.map((message) => {
                  const isOwnMessage = message.senderRole === 'user'

                  return (
                    <div
                      key={message._id}
                      className={`flex ${isOwnMessage ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-3xl px-4 py-3 ${
                          isOwnMessage ? 'bg-black text-white' : 'bg-white text-black shadow-sm'
                        }`}
                      >
                        <p className="text-sm leading-7">{message.text}</p>
                        <p
                          className={`mt-2 text-[11px] ${isOwnMessage ? 'text-white/70' : 'text-black/40'}`}
                        >
                          {formatMessageTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="border-t border-black/10 bg-white p-3"
              >
                <div className="flex items-center gap-2">
                  <Button
                    type="submit"
                    disabled={!draft.trim() || isSending || !conversation?._id}
                    className="h-11 w-11 rounded-full bg-black text-white hover:bg-black/90"
                  >
                    <SendHorizontal className="h-5 w-5" />
                  </Button>
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="پیام خود را بنویسید..."
                    className="h-11 flex-1 rounded-full border border-black/10 px-4 text-right text-sm outline-none transition focus:border-black"
                  />
                </div>
              </form>
            </>
          )}
        </div>
      )}
    </>
  )
}
