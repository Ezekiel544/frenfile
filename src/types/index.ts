// Types - identical to web version

export interface Contact {
  id: string
  fullName: string
  phoneNumber: string
  role: string
  memoryNote: string
  photo?: string
  eventFolderId: string
  createdAt: string
}

// export interface EventFolder {
//   id: string
//   name: string
//   date: string
//   location?: string
//   description?: string
//   createdAt: string
// }
export interface EventFolder {
  id: string
  name: string
  date: string
  location?: string
  description?: string
  photo?: string   
  createdAt: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export type Screen = 
  | 'onboarding'
  | 'login'
  | 'signup'
  | 'home'
  | 'events'
  | 'create-event'
  | 'event-details'
  | 'add-contact'
  | 'contact-details'
  | 'search'
  | 'profile'
  | 'contact-saved'

// Navigation types for React Navigation
export type RootStackParamList = {
  Onboarding: undefined
  Login: undefined
  Signup: undefined
  MainTabs: undefined
  CreateEvent: undefined
  EventDetails: { eventId: string }
  AddContact: { eventId?: string }
  ContactDetails: { contactId: string }
  ContactSaved: undefined
}

export type MainTabParamList = {
  Home: undefined
  Events: undefined
  Search: undefined
  Profile: undefined
}
export interface AppNotification {
  id: string
  title: string
  message: string
  type: 'contact' | 'event' | 'profile' | 'auth' | 'system'
  read: boolean
  createdAt: string
}