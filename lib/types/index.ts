// Type definitions for the application

export type StudentStatus = 'active' | 'inactive' | 'archived'
export type LessonStatus = 'scheduled' | 'completed' | 'canceled' | 'no_show'
export type PaymentMethod = 'cash' | 'bank_transfer' | 'card' | 'other'

export interface Student {
  id: string
  teacherId: string
  name: string
  email?: string
  phone?: string
  defaultLessonPrice: number
  status: StudentStatus
  notes?: string
  createdAt: Date
  updatedAt: Date
  deletedAt?: Date
}

export interface Lesson {
  id: string
  teacherId: string
  studentId?: string
  googleEventId?: string
  title?: string
  startTime: Date
  endTime: Date
  durationMinutes?: number
  price: number
  status: LessonStatus
  notes?: string
  createdAt: Date
  updatedAt: Date
  syncedAt?: Date
}

export interface Payment {
  id: string
  teacherId: string
  studentId: string
  amount: number
  currency: string
  paymentDate: Date
  paymentMethod: PaymentMethod
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface Teacher {
  id: string
  userId: string
  defaultCurrency: string
  timezone: string
  googleCalendarId?: string
  createdAt: Date
  updatedAt: Date
}

