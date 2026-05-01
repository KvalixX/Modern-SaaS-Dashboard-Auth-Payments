'use client'

import { useState, useEffect } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Icon } from '@iconify/react'
import { useAuth } from '@/app/context/AuthContext'
import { API_URL } from '@/lib/constants'
import { toast } from 'react-hot-toast'

export const OnboardingWizard = () => {
  const { user, isAuthenticated } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  // Form states
  const [name, setName] = useState('')
  const [useCase, setUseCase] = useState('')
  const [teamEmail, setTeamEmail] = useState('')

  useEffect(() => {
    // Show onboarding if user is logged in but hasn't completed it
    // Note: In a real app, this status would come from the user profile object
    // For now, we check the user object if it exists
    if (isAuthenticated && user && (user as any).hasCompletedOnboarding === false) {
      setName(user.name || '')
      setIsOpen(true)
    }
  }, [isAuthenticated, user])

  const handleNext = () => setStep(s => s + 1)
  const handleBack = () => setStep(s => s - 1)

  const handleComplete = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('saas_auth_token')
      const res = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          name, 
          hasCompletedOnboarding: true 
        }),
      })

      if (res.ok) {
        // Also invite team member if provided
        if (teamEmail) {
          await fetch(`${API_URL}/teams/invite`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}` 
            },
            body: JSON.stringify({ email: teamEmail }),
          })
        }

        toast.success('Onboarding complete! Welcome aboard.')
        setIsOpen(false)
        window.location.reload() // Refresh to update user state globally
      }
    } catch (err) {
      toast.error('Failed to complete onboarding')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
        <div className="bg-primary p-8 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
                <Icon icon="solar:Stars-minimalistic-bold-duotone" height={120} />
            </div>
            <div className="flex items-center gap-2 mb-2">
                <div className="h-1.5 w-8 bg-white rounded-full"></div>
                <div className={`h-1.5 w-8 rounded-full ${step >= 2 ? 'bg-white' : 'bg-white/30'}`}></div>
                <div className={`h-1.5 w-8 rounded-full ${step >= 3 ? 'bg-white' : 'bg-white/30'}`}></div>
            </div>
            <DialogHeader className="text-left">
              <DialogTitle className="text-3xl font-black tracking-tight text-white">
                  {step === 1 && "Welcome to Kvalix!"}
                  {step === 2 && "Personalize it."}
                  {step === 3 && "Build together."}
              </DialogTitle>
              <DialogDescription className="text-white/70 text-sm mt-1">
                  {step === 1 && "Let's get your account set up in seconds."}
                  {step === 2 && "Tell us how you plan to use the dashboard."}
                  {step === 3 && "Invite your team to get started faster."}
              </DialogDescription>
            </DialogHeader>
        </div>

        <div className="p-8 bg-white dark:bg-darkgray">
            {step === 1 && (
                <div className="space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="font-bold text-dark dark:text-white">What should we call you?</Label>
                        <Input 
                            id="name" 
                            placeholder="Your full name" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="rounded-xl py-6"
                        />
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-start gap-3">
                        <div className="p-2 bg-primary/10 text-primary rounded-lg mt-1">
                            <Icon icon="solar:shield-user-bold-duotone" height={20} />
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">
                            Your name will be visible to your team members and used in automated notifications.
                        </p>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-4 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Label className="font-bold text-dark dark:text-white">Primary use case</Label>
                    <div className="grid grid-cols-1 gap-3">
                        {['SaaS Product', 'Marketing Agency', 'Internal Tool', 'Personal Project'].map((item) => (
                            <button
                                key={item}
                                onClick={() => setUseCase(item)}
                                className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                                    useCase === item 
                                    ? 'border-primary bg-primary/5 text-primary' 
                                    : 'border-gray-100 dark:border-gray-800 hover:border-gray-200'
                                }`}
                            >
                                <span className="font-bold text-sm">{item}</span>
                                {useCase === item && <Icon icon="solar:check-circle-bold" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="space-y-2">
                        <Label htmlFor="team" className="font-bold text-dark dark:text-white">Invite a teammate (Optional)</Label>
                        <Input 
                            id="team" 
                            type="email"
                            placeholder="teammate@example.com" 
                            value={teamEmail}
                            onChange={(e) => setTeamEmail(e.target.value)}
                            className="rounded-xl py-6"
                        />
                    </div>
                    <div className="text-center p-6 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-3xl">
                        <div className="h-12 w-12 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Icon icon="solar:users-group-two-rounded-bold-duotone" height={24} className="text-gray-300" />
                        </div>
                        <p className="text-xs text-gray-400">
                            Teams that collaborate are 3x more likely to succeed. You can always invite people later.
                        </p>
                    </div>
                </div>
            )}

            <DialogFooter className="mt-8 flex-row justify-between gap-4 sm:justify-between">
                {step > 1 ? (
                    <Button variant="ghost" onClick={handleBack} className="font-bold text-gray-400 rounded-xl">
                        Back
                    </Button>
                ) : (
                    <div />
                )}
                
                {step < 3 ? (
                    <Button onClick={handleNext} disabled={step === 1 && !name} className="px-8 py-6 font-bold rounded-xl shadow-lg shadow-primary/20">
                        Continue
                        <Icon icon="solar:arrow-right-linear" className="ml-2" />
                    </Button>
                ) : (
                    <Button onClick={handleComplete} disabled={loading} className="px-8 py-6 font-bold rounded-xl shadow-lg shadow-primary/20">
                        {loading ? "Finishing..." : "Complete Setup"}
                    </Button>
                )}
            </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
