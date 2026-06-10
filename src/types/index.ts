export type MemberRole = 'admin' | 'editor' | 'viewer'

export interface Profile {
  id: string
  name: string
  photoURL?: string
  birthDate?: string
  notes?: string
  createdBy: string
  createdAt: Date
}

export interface Member {
  uid: string
  displayName: string
  email: string
  photoURL?: string
  role: MemberRole
  joinedAt: Date
}

export interface Medication {
  id: string
  profileId: string
  name: string
  dose: string
  schedule: string[]
  active: boolean
  notes?: string
  photoURL?: string
  createdAt: Date
}

export interface DailyLog {
  id: string
  profileId: string
  date: string
  authorId: string
  authorName: string
  type: 'medication' | 'meal' | 'hygiene' | 'mood' | 'incident' | 'general'
  content: string
  createdAt: Date
}

export interface Appointment {
  id: string
  profileId: string
  title: string
  datetime: Date
  doctor?: string
  location?: string
  notes?: string
  createdBy: string
  createdAt: Date
}

export interface FeedPost {
  id: string
  profileId: string
  authorId: string
  authorName: string
  authorPhoto?: string
  content: string
  createdAt: Date
}

export interface Invite {
  id: string
  profileId: string
  profileName: string
  createdBy: string
  createdByName: string
  expiresAt: Date
  used: boolean
}
