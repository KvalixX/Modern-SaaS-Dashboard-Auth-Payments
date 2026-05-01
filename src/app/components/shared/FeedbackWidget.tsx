'use client'

import { useState } from 'react'
import { Icon } from '@iconify/react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from '@/components/ui/textarea'

export function FeedbackWidget() {
  const [feedback, setFeedback] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!feedback) return
    setLoading(true)
    // Simulate API call
    await new Promise(r => setTimeout(r, 1000))
    setLoading(false)
    setSubmitted(true)
    setFeedback('')
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="fixed bottom-6 right-6 z-[99]">
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            className="rounded-full h-12 w-12 shadow-2xl shadow-primary/20 hover:scale-110 transition-transform p-0"
          >
            <Icon icon="solar:chat-line-bold-duotone" height={24} />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-6 rounded-2xl shadow-2xl border-gray-100 dark:border-gray-800" align="end" sideOffset={12}>
          {submitted ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon icon="solar:check-circle-bold-duotone" height={24} />
              </div>
              <h4 className="font-bold mb-1">Thank you!</h4>
              <p className="text-xs text-gray-500">Your feedback helps us improve Kvalix.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-dark dark:text-white flex items-center gap-2">
                  <Icon icon="solar:magic-stick-3-bold-duotone" className="text-primary" />
                  Send Feedback
                </h4>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">We'd love to hear from you</p>
              </div>
              <Textarea 
                placeholder="What can we improve?" 
                className="resize-none h-24 bg-gray-50 dark:bg-gray-900 border-none rounded-xl text-sm"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
              <Button 
                onClick={handleSubmit} 
                disabled={!feedback || loading}
                className="w-full rounded-xl font-bold"
              >
                {loading && <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>}
                Send Feedback
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
