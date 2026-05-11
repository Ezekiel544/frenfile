import AsyncStorage from '@react-native-async-storage/async-storage'

const BASE_URL = 'https://vending-makeover-safeguard.ngrok-free.dev/api'
const CLOUDINARY_CLOUD_NAME = 'djbrhpk0a'
const CLOUDINARY_UPLOAD_PRESET = 'frenfile'

const getToken = async () => {
  return await AsyncStorage.getItem('token')
}

const headers = async () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${await getToken()}`,
  'ngrok-skip-browser-warning': 'true',
})

// Image Upload
export const uploadImage = async (uri: string): Promise<string> => {
  console.log('uploadImage called with uri:', uri)

  const fileUri = uri.startsWith('file://') ? uri : `file://${uri}`

  const formData = new FormData()
  formData.append('file', {
    uri: fileUri,
    type: 'image/jpeg',
    name: 'photo.jpg',
  } as any)
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME)

  console.log('Sending to Cloudinary...')

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  )

  const data = await res.json()
  console.log('Cloudinary response:', JSON.stringify(data))

  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || 'Upload failed')
  }

  return data.secure_url
}

// Auth
export const apiSignup = async (name: string, email: string, password: string) => {
  const res = await fetch(`${BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify({ name, email, password }),
  })
  return res.json()
}

export const apiLogin = async (email: string, password: string) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify({ email, password }),
  })
  return res.json()
}

export const apiUpdateProfile = async (data: { name: string; email: string; avatar?: string }) => {
  const res = await fetch(`${BASE_URL}/auth/profile`, {
    method: 'PUT',
    headers: await headers(),
    body: JSON.stringify(data),
  })
  return res.json()
}

// Contacts
export const apiFetchContacts = async () => {
  const res = await fetch(`${BASE_URL}/contacts`, { headers: await headers() })
  return res.json()
}

export const apiCreateContact = async (contact: any) => {
  const res = await fetch(`${BASE_URL}/contacts`, {
    method: 'POST',
    headers: await headers(),
    body: JSON.stringify(contact),
  })
  return res.json()
}

export const apiUpdateContact = async (id: string, contact: any) => {
  const res = await fetch(`${BASE_URL}/contacts/${id}`, {
    method: 'PUT',
    headers: await headers(),
    body: JSON.stringify(contact),
  })
  return res.json()
}

export const apiDeleteContact = async (id: string) => {
  const res = await fetch(`${BASE_URL}/contacts/${id}`, {
    method: 'DELETE',
    headers: await headers(),
  })
  return res.json()
}

// Events
export const apiFetchEvents = async () => {
  const res = await fetch(`${BASE_URL}/events`, { headers: await headers() })
  return res.json()
}

export const apiCreateEvent = async (event: any) => {
  const res = await fetch(`${BASE_URL}/events`, {
    method: 'POST',
    headers: await headers(),
    body: JSON.stringify(event),
  })
  return res.json()
}

export const apiUpdateEvent = async (id: string, event: any) => {
  const res = await fetch(`${BASE_URL}/events/${id}`, {
    method: 'PUT',
    headers: await headers(),
    body: JSON.stringify(event),
  })
  return res.json()
}

export const apiDeleteEvent = async (id: string) => {
  const res = await fetch(`${BASE_URL}/events/${id}`, {
    method: 'DELETE',
    headers: await headers(),
  })
  return res.json()
}