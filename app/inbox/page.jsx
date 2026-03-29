'use client'

import axios from 'axios'
import { MessageCircle } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value))
  } catch {
    return ''
  }
}

export default function InboxPage() {
  const { data: session, status } = useSession()
  const [conversations, setConversations] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!session?.user?.admin) {
      if (status !== 'loading') {
        setIsLoading(false)
      }
      return
    }

    const fetchConversations = async () => {
      try {
        const response = await axios.get('/api/admin/chat/conversations')
        setConversations(
          Array.isArray(response.data?.conversations) ? response.data.conversations : [],
        )
      } catch (error) {
        setConversations([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchConversations()
  }, [session, status])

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
      className="min-h-screen bg-gray-50 px-4 py-10 font-nian sm:px-8 lg:px-16"
      dir="rtl"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 bg-black px-6 py-6 text-right text-white sm:px-8">
          <h1 className="text-3xl font-black sm:text-4xl">صندوق پیام مشتریان</h1>
          <p className="mt-2 text-base text-white/70">
            لیست گفتگوهای پشتیبانی و پیام‌های دریافتی از کاربران.
          </p>
        </div>

        <div className="grid gap-4">
          {conversations.length === 0 && (
            <div className="rounded-3xl border border-dashed border-black/10 bg-white px-6 py-12 text-center text-black/50 shadow-sm">
              هنوز گفتگویی ثبت نشده است.
            </div>
          )}

          {conversations.map((conversation) => (
            <Link
              key={conversation._id}
              href={`/inbox/${conversation._id}`}
              className="block rounded-3xl border border-black/10 bg-white px-5 py-5 text-right shadow-sm transition hover:border-black/20 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-full bg-black/5 p-3 text-black">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-black text-black">
                        {conversation.user?.name || 'کاربر'}
                      </h2>
                      {conversation.unreadByAdmin > 0 && (
                        <span className="rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
                          {conversation.unreadByAdmin}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-black/50">{conversation.user?.email || '-'}</p>
                  </div>
                </div>
                <p className="text-sm text-black/40">
                  {formatDate(conversation.lastMessageAt || conversation.updatedAt)}
                </p>
              </div>
              <p className="mt-4 line-clamp-2 text-base leading-7 text-black/70">
                {conversation.lastMessagePreview || 'برای مشاهده گفتگو کلیک کنید.'}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
