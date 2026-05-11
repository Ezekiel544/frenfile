import { create } from 'zustand'
import { Contact, EventFolder, User, AppNotification } from '../types'
import { apiCreateContact, apiUpdateContact, apiDeleteContact, apiCreateEvent, apiUpdateEvent, apiDeleteEvent, apiFetchContacts, apiFetchEvents } from '../services/api'

const generateId = () => Math.random().toString(36).substring(2, 15)

interface AppState {
  // Auth state
  isAuthenticated: boolean
  hasCompletedOnboarding: boolean
  user: User | null
  dataLoaded: boolean

  // Data
  contacts: Contact[]
  eventFolders: EventFolder[]
  activeEventId: string | null
  selectedContactId: string | null
  selectedEventId: string | null
  searchQuery: string

  // Notifications
  notifications: AppNotification[]
  unreadCount: number

  // Actions
  setAuthenticated: (value: boolean) => void
  setOnboardingComplete: () => void
  setUser: (user: User | null) => void
  loadData: () => Promise<void>

  // Contact actions
  addContact: (contact: Omit<Contact, 'id' | 'createdAt'>) => Promise<void>
  updateContact: (id: string, contact: Partial<Contact>) => Promise<void>
  deleteContact: (id: string) => Promise<void>
  setSelectedContact: (id: string | null) => void

  // Event folder actions
  addEventFolder: (folder: Omit<EventFolder, 'id' | 'createdAt'>) => Promise<void>
  updateEventFolder: (id: string, folder: Partial<EventFolder>) => Promise<void>
  deleteEventFolder: (id: string) => Promise<void>
  setActiveEvent: (id: string | null) => void
  setSelectedEvent: (id: string | null) => void

  // Search
  setSearchQuery: (query: string) => void

  // Notification actions
  addNotification: (notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void
  markAllRead: () => void
  markOneRead: (id: string) => void
  clearNotifications: () => void

  // Computed
  getContactsByEvent: (eventId: string) => Contact[]
  getRecentContacts: (limit?: number) => Contact[]
  searchContacts: (query: string) => Contact[]
  getActiveEvent: () => EventFolder | null
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  isAuthenticated: false,
  hasCompletedOnboarding: false,
  user: null,
  dataLoaded: false,
  contacts: [],
  eventFolders: [],
  activeEventId: null,
  selectedContactId: null,
  selectedEventId: null,
  searchQuery: '',
  notifications: [],
  unreadCount: 0,

  // Auth
  setAuthenticated: (value) => set({
    isAuthenticated: value,
    dataLoaded: value ? get().dataLoaded : false,
  }),
  setOnboardingComplete: () => set({ hasCompletedOnboarding: true }),
  setUser: (user) => set({ user }),

  // Load data — only runs once per session
  loadData: async () => {
    if (get().dataLoaded) return
    try {
      const [contacts, events] = await Promise.all([
        apiFetchContacts(),
        apiFetchEvents(),
      ])
      const uniqueContacts = Array.from(
        new Map(contacts.map((c: any) => [c._id, { ...c, id: c._id }])).values()
      )
      const uniqueEvents = Array.from(
        new Map(events.map((e: any) => [e._id, { ...e, id: e._id }])).values()
      )
      set({
        contacts: uniqueContacts as Contact[],
        eventFolders: uniqueEvents as EventFolder[],
        dataLoaded: true,
      })
    } catch (err) {
      console.error('Failed to load data:', err)
    }
  },

  // Contacts
  addContact: async (contact) => {
    try {
      const data = await apiCreateContact(contact)
      set((state) => ({
        contacts: [...state.contacts, { ...data, id: data._id }]
      }))
      get().addNotification({
        title: 'Contact Saved',
        message: `${contact.fullName} was added to your contacts`,
        type: 'contact',
      })
    } catch (err) {
      console.error('Failed to add contact:', err)
      throw err
    }
  },

  updateContact: async (id, updates) => {
    try {
      const contact = get().contacts.find(c => c.id === id)
      const mongoId = (contact as any)?._id || id
      const data = await apiUpdateContact(mongoId, updates)
      set((state) => ({
        contacts: state.contacts.map(c =>
          c.id === id ? { ...data, id: data._id } : c
        )
      }))
      get().addNotification({
        title: 'Contact Updated',
        message: 'Contact details have been updated',
        type: 'contact',
      })
    } catch (err) {
      console.error('Failed to update contact:', err)
      throw err
    }
  },

  deleteContact: async (id) => {
    const contact = get().contacts.find(c => c.id === id)
    if (!contact) return

    // Remove from UI immediately
    set((state) => ({
      contacts: state.contacts.filter(c => c.id !== id)
    }))

    try {
      const mongoId = (contact as any)._id || id
      await apiDeleteContact(mongoId)
    } catch (err) {
      console.error('Failed to delete contact on server:', err)
      // Restore if server fails
      set((state) => ({
        contacts: [...state.contacts, contact]
      }))
      throw err
    }

    get().addNotification({
      title: 'Contact Deleted',
      message: `${contact.fullName} was removed`,
      type: 'contact',
    })
  },

  setSelectedContact: (id) => set({ selectedContactId: id }),

  // Event folders
  addEventFolder: async (folder) => {
    try {
      const data = await apiCreateEvent(folder)
      const newId = data._id
      set((state) => ({
        eventFolders: [...state.eventFolders, { ...data, id: newId }],
        activeEventId: newId
      }))
      get().addNotification({
        title: 'Event Created',
        message: `"${folder.name}" folder is ready`,
        type: 'event',
      })
    } catch (err) {
      console.error('Failed to add event folder:', err)
      throw err
    }
  },

  updateEventFolder: async (id, updates) => {
    try {
      const folder = get().eventFolders.find(f => f.id === id)
      const mongoId = (folder as any)?._id || id
      const data = await apiUpdateEvent(mongoId, updates)
      set((state) => ({
        eventFolders: state.eventFolders.map(f =>
          f.id === id ? { ...data, id: data._id } : f
        )
      }))
      get().addNotification({
        title: 'Event Updated',
        message: 'Event folder has been updated',
        type: 'event',
      })
    } catch (err) {
      console.error('Failed to update event folder:', err)
      throw err
    }
  },

  deleteEventFolder: async (id) => {
    const folder = get().eventFolders.find(f => f.id === id)
    if (!folder) return

    const removedContacts = get().contacts.filter(c => c.eventFolderId === id)

    // Remove from UI immediately
    set((state) => ({
      eventFolders: state.eventFolders.filter(f => f.id !== id),
      contacts: state.contacts.filter(c => c.eventFolderId !== id),
      activeEventId: state.activeEventId === id ? null : state.activeEventId
    }))

    try {
      const mongoId = (folder as any)._id || id
      await apiDeleteEvent(mongoId)
    } catch (err) {
      console.error('Failed to delete event on server:', err)
      // Restore if server fails
      set((state) => ({
        eventFolders: [...state.eventFolders, folder],
        contacts: [...state.contacts, ...removedContacts],
      }))
      throw err
    }

    get().addNotification({
      title: 'Event Deleted',
      message: `"${folder.name}" folder was removed`,
      type: 'event',
    })
  },

  setActiveEvent: (id) => set({ activeEventId: id }),
  setSelectedEvent: (id) => set({ selectedEventId: id }),

  // Search
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Notifications
  addNotification: (notification) => set((state) => {
    const newNotif: AppNotification = {
      ...notification,
      id: generateId(),
      read: false,
      createdAt: new Date().toISOString(),
    }
    return {
      notifications: [newNotif, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }
  }),

  markAllRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read: true })),
    unreadCount: 0,
  })),

  markOneRead: (id) => set((state) => {
    const notif = state.notifications.find(n => n.id === id)
    if (!notif || notif.read) return state
    return {
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }
  }),

  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),

  // Computed
  getContactsByEvent: (eventId) => {
    return get().contacts.filter(c => c.eventFolderId === eventId)
  },

  getRecentContacts: (limit = 5) => {
    return [...get().contacts]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit)
  },

  searchContacts: (query) => {
    const q = query.toLowerCase()
    const state = get()
    return state.contacts.filter(c =>
      c.fullName.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.memoryNote.toLowerCase().includes(q) ||
      state.eventFolders.find(e => e.id === c.eventFolderId)?.name.toLowerCase().includes(q)
    )
  },

  getActiveEvent: () => {
    const state = get()
    return state.eventFolders.find(e => e.id === state.activeEventId) || null
  }
}))