'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma/client'

export interface TeacherProfile {
  id: string
  userId: string
  defaultCurrency: string
  timezone: string
  googleCalendarId: string | null
  createdAt: Date
  updatedAt: Date
}

export async function getCurrentUser() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return null
    }

    // Get or create teacher profile
    let teacher = await prisma.teacher.findUnique({
      where: { userId: user.id },
    })

    if (!teacher) {
      // Auto-create teacher profile on first login
      teacher = await prisma.teacher.create({
        data: {
          userId: user.id,
          defaultCurrency: 'RSD',
          timezone: 'Europe/Belgrade',
        },
      })
    }

    return {
      id: teacher.id,
      userId: teacher.userId,
      email: user.email,
      name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Korisnik',
      avatarUrl: user.user_metadata?.avatar_url || null,
      defaultCurrency: teacher.defaultCurrency,
      timezone: teacher.timezone,
      googleCalendarId: teacher.googleCalendarId,
      createdAt: teacher.createdAt,
      updatedAt: teacher.updatedAt,
    }
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
}

