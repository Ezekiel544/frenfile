import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, router } from 'expo-router'
import { uploadImage } from '../services/api'
import * as Contacts from 'expo-contacts'
import {
  ArrowLeft,
  Camera,
  Phone,
  User,
  Briefcase,
  FileText,
  FolderOpen,
  Calendar,
  MoreVertical,
  Download,
  Pencil,
  Trash2,
  Check,
  ChevronDown,
  Search,
} from 'lucide-react-native'
import * as ImagePicker from 'expo-image-picker'

import { useAppStore } from '../store/useAppStore'
import { Contact, EventFolder } from '../types'
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Button, Card, Avatar, IconButton, Input } from '../components'

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

type CountryCode = {
  name: string
  code: string
  iso: string
  maxLength: number
  flag: string
}

const COUNTRY_CODES: CountryCode[] = [
  { name: 'Nigeria', code: '+234', iso: 'NG', maxLength: 10, flag: '🇳🇬' },
  { name: 'United States', code: '+1', iso: 'US', maxLength: 10, flag: '🇺🇸' },
  { name: 'United Kingdom', code: '+44', iso: 'GB', maxLength: 10, flag: '🇬🇧' },
  { name: 'Ghana', code: '+233', iso: 'GH', maxLength: 9, flag: '🇬🇭' },
  { name: 'Kenya', code: '+254', iso: 'KE', maxLength: 9, flag: '🇰🇪' },
  { name: 'South Africa', code: '+27', iso: 'ZA', maxLength: 9, flag: '🇿🇦' },
  { name: 'Canada', code: '+1', iso: 'CA', maxLength: 10, flag: '🇨🇦' },
  { name: 'India', code: '+91', iso: 'IN', maxLength: 10, flag: '🇮🇳' },
  { name: 'Germany', code: '+49', iso: 'DE', maxLength: 11, flag: '🇩🇪' },
  { name: 'France', code: '+33', iso: 'FR', maxLength: 9, flag: '🇫🇷' },
  { name: 'Brazil', code: '+55', iso: 'BR', maxLength: 11, flag: '🇧🇷' },
  { name: 'China', code: '+86', iso: 'CN', maxLength: 11, flag: '🇨🇳' },
  { name: 'Japan', code: '+81', iso: 'JP', maxLength: 10, flag: '🇯🇵' },
  { name: 'Australia', code: '+61', iso: 'AU', maxLength: 9, flag: '🇦🇺' },
  { name: 'UAE', code: '+971', iso: 'AE', maxLength: 9, flag: '🇦🇪' },
  { name: 'Saudi Arabia', code: '+966', iso: 'SA', maxLength: 9, flag: '🇸🇦' },
  { name: 'Ethiopia', code: '+251', iso: 'ET', maxLength: 9, flag: '🇪🇹' },
  { name: 'Egypt', code: '+20', iso: 'EG', maxLength: 10, flag: '🇪🇬' },
  { name: 'Tanzania', code: '+255', iso: 'TZ', maxLength: 9, flag: '🇹🇿' },
  { name: 'Uganda', code: '+256', iso: 'UG', maxLength: 9, flag: '🇺🇬' },
  { name: 'Rwanda', code: '+250', iso: 'RW', maxLength: 9, flag: '🇷🇼' },
  { name: 'Senegal', code: '+221', iso: 'SN', maxLength: 9, flag: '🇸🇳' },
  { name: 'Ivory Coast', code: '+225', iso: 'CI', maxLength: 10, flag: '🇨🇮' },
  { name: 'Cameroon', code: '+237', iso: 'CM', maxLength: 9, flag: '🇨🇲' },
  { name: 'Mexico', code: '+52', iso: 'MX', maxLength: 10, flag: '🇲🇽' },
  { name: 'Argentina', code: '+54', iso: 'AR', maxLength: 10, flag: '🇦🇷' },
  { name: 'Pakistan', code: '+92', iso: 'PK', maxLength: 10, flag: '🇵🇰' },
  { name: 'Bangladesh', code: '+880', iso: 'BD', maxLength: 10, flag: '🇧🇩' },
  { name: 'Indonesia', code: '+62', iso: 'ID', maxLength: 11, flag: '🇮🇩' },
  { name: 'Turkey', code: '+90', iso: 'TR', maxLength: 10, flag: '🇹🇷' },
  { name: 'Italy', code: '+39', iso: 'IT', maxLength: 10, flag: '🇮🇹' },
  { name: 'Spain', code: '+34', iso: 'ES', maxLength: 9, flag: '🇪🇸' },
  { name: 'Netherlands', code: '+31', iso: 'NL', maxLength: 9, flag: '🇳🇱' },
  { name: 'Sweden', code: '+46', iso: 'SE', maxLength: 9, flag: '🇸🇪' },
  { name: 'Norway', code: '+47', iso: 'NO', maxLength: 8, flag: '🇳🇴' },
  { name: 'Portugal', code: '+351', iso: 'PT', maxLength: 9, flag: '🇵🇹' },
  { name: 'Singapore', code: '+65', iso: 'SG', maxLength: 8, flag: '🇸🇬' },
  { name: 'Malaysia', code: '+60', iso: 'MY', maxLength: 9, flag: '🇲🇾' },
  { name: 'Philippines', code: '+63', iso: 'PH', maxLength: 10, flag: '🇵🇭' },
  { name: 'New Zealand', code: '+64', iso: 'NZ', maxLength: 9, flag: '🇳🇿' },
]

function CountryCodePicker({
  selected,
  onSelect,
}: {
  selected: CountryCode
  onSelect: (country: CountryCode) => void
}) {
  const [visible, setVisible] = useState(false)
  const [search, setSearch] = useState('')

  const filtered = COUNTRY_CODES.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.includes(search)
  )

  return (
    <>
      <TouchableOpacity
        style={styles.countryPickerButton}
        onPress={() => setVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.countryFlag}>{selected.flag}</Text>
        <Text style={styles.countryCode}>{selected.code}</Text>
        <ChevronDown size={14} color={colors.mutedForeground} />
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Country Code</Text>
              <TouchableOpacity onPress={() => { setVisible(false); setSearch('') }}>
                <Text style={styles.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.searchRow}>
              <Search size={16} color={colors.mutedForeground} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search country or code..."
                placeholderTextColor={colors.mutedForeground}
                value={search}
                onChangeText={setSearch}
                autoFocus
              />
            </View>
            <FlatList
              data={filtered}
              keyExtractor={(item) => item.iso}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isSelected = item.iso === selected.iso
                return (
                  <TouchableOpacity
                    style={[styles.countryItem, isSelected && styles.countryItemSelected]}
                    onPress={() => {
                      onSelect(item)
                      setVisible(false)
                      setSearch('')
                    }}
                  >
                    <Text style={styles.countryItemFlag}>{item.flag}</Text>
                    <Text style={styles.countryItemName}>{item.name}</Text>
                    <Text style={styles.countryItemCode}>{item.code}</Text>
                    {isSelected && <Check size={16} color={colors.primary} />}
                  </TouchableOpacity>
                )
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  )
}

function validateFullName(name: string) {
  if (!name.trim()) return 'Full name is required'
  if (name.trim().length < 3) return 'Full name must be at least 3 characters'
  return null
}

function validatePhone(phone: string, country: CountryCode) {
  if (!phone.trim()) return 'Phone number is required'
  const digitsOnly = phone.replace(/\D/g, '')
  if (digitsOnly.length !== country.maxLength)
    return `Phone number must be ${country.maxLength} digits for ${country.name} (${country.code})`
  return null
}

function validateRole(role: string) {
  if (!role.trim()) return 'Role / Title is required'
  return null
}

function validateMemoryNote(note: string) {
  if (!note.trim()) return 'Memory note is required'
  return null
}

// ==============================
// Add Contact Screen
// ==============================
export default function AddContactScreen() {
  const { eventId } = useLocalSearchParams<{ eventId?: string }>()
  const { eventFolders, activeEventId, selectedEventId, addContact } = useAppStore()

  const [photo, setPhoto] = useState<string | undefined>()
  const [loading, setLoading] = useState(false) // ✅ loading state
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(
    COUNTRY_CODES.find((c) => c.iso === 'NG') ?? COUNTRY_CODES[0]
  )
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    role: '',
    memoryNote: '',
    eventFolderId: eventId || selectedEventId || activeEventId || '',
  })

  const [folderDropdownOpen, setFolderDropdownOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string | null>>({})

  const validate = () => {
    const newErrors = {
      fullName: validateFullName(formData.fullName),
      phoneNumber: validatePhone(formData.phoneNumber, selectedCountry),
      role: validateRole(formData.role),
      memoryNote: validateMemoryNote(formData.memoryNote),
      eventFolderId: !formData.eventFolderId ? 'Please select an event folder' : null,
    }
    setErrors(newErrors)
    return Object.values(newErrors).every((e) => e === null)
  }

  const touch = (field: string, value: string) => {
    if (!submitted) return
    let error: string | null = null
    if (field === 'fullName') error = validateFullName(value)
    if (field === 'phoneNumber') error = validatePhone(value, selectedCountry)
    if (field === 'role') error = validateRole(value)
    if (field === 'memoryNote') error = validateMemoryNote(value)
    setErrors((prev) => ({ ...prev, [field]: error }))
  }

  const pickImage = async () => {
    Alert.alert('Add Photo', 'Choose how you want to add a photo', [
      {
        text: 'Take Photo',
        onPress: async () => {
          const permission = await ImagePicker.requestCameraPermissionsAsync()
          if (!permission.granted) {
            Alert.alert('Permission needed', 'Please allow camera access in your settings.')
            return
          }
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.8,
          })
          if (!result.canceled) setPhoto(result.assets[0].uri)
        },
      },
      {
        text: 'Choose from Gallery',
        onPress: async () => {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
          if (!permission.granted) {
            Alert.alert('Permission needed', 'Please allow photo library access in your settings.')
            return
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.8,
          })
          if (!result.canceled) setPhoto(result.assets[0].uri)
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  const handleSubmit = async () => {
    // ✅ Guard: prevent double tap
    if (loading) return

    setSubmitted(true)
    const isValid = validate()
    if (!isValid) return

    setLoading(true)
    try {
      let photoUrl = undefined
      if (photo) {
        try {
          photoUrl = await uploadImage(photo)
        } catch (err) {
          Alert.alert('Photo upload failed', 'Contact will be saved without photo')
        }
      }

      await addContact({
        fullName: formData.fullName,
        phoneNumber: `${selectedCountry.code}${formData.phoneNumber}`,
        role: formData.role,
        memoryNote: formData.memoryNote,
        eventFolderId: formData.eventFolderId,
        photo: photoUrl,
      })

      router.push('/ContactSaved')
    } catch (err) {
      Alert.alert('Error', 'Failed to save contact. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <IconButton
            icon={<ArrowLeft size={20} color={colors.foreground} />}
            onPress={() => router.back()}
          />
          <Text style={styles.headerTitle}>Add Contact</Text>
          <View style={{ width: 40 }} />
        </View>

        <TouchableOpacity
          style={styles.photoUpload}
          onPress={pickImage}
          activeOpacity={0.85}
          disabled={loading}
        >
          <View style={styles.contactImageWrapper}>
            <View style={styles.avatarCircle}>
              {photo ? (
                <Image source={{ uri: photo }} style={{ width: 112, height: 112, borderRadius: 56 }} />
              ) : (
                <Avatar name={formData.fullName || 'New'} size={112} />
              )}
            </View>
            <View style={styles.contactCameraButton}>
              <Camera size={16} color="#fff" />
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>BASIC INFO</Text>

          <View style={styles.inputContainer}>
            <Input
              label="Full Name *"
              placeholder="John Doe"
              value={formData.fullName}
              onChangeText={(text) => {
                setFormData({ ...formData, fullName: text })
                touch('fullName', text)
              }}
              icon={<User size={16} color={colors.mutedForeground} />}
              editable={!loading}
            />
            {!!errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <Phone size={16} color={colors.mutedForeground} />
              <Text style={styles.inputLabel}>Phone Number *</Text>
            </View>
            <View style={styles.phoneRow}>
              <CountryCodePicker
                selected={selectedCountry}
                onSelect={(country) => {
                  setSelectedCountry(country)
                  if (submitted) {
                    setErrors((prev) => ({
                      ...prev,
                      phoneNumber: validatePhone(formData.phoneNumber, country),
                    }))
                  }
                }}
              />
              <TextInput
                style={styles.phoneInput}
                placeholder={`${'0'.repeat(selectedCountry.maxLength)}`}
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
                value={formData.phoneNumber}
                maxLength={selectedCountry.maxLength}
                editable={!loading}
                onChangeText={(text) => {
                  const digits = text.replace(/\D/g, '')
                  setFormData({ ...formData, phoneNumber: digits })
                  touch('phoneNumber', digits)
                }}
              />
              <Text style={styles.digitCounter}>
                {formData.phoneNumber.replace(/\D/g, '').length}/{selectedCountry.maxLength}
              </Text>
            </View>
            {!!errors.phoneNumber && <Text style={styles.errorText}>{errors.phoneNumber}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Input
              label="Role / Title *"
              placeholder="e.g., Product Manager at Google"
              value={formData.role}
              onChangeText={(text) => {
                setFormData({ ...formData, role: text })
                touch('role', text)
              }}
              icon={<Briefcase size={16} color={colors.mutedForeground} />}
              editable={!loading}
            />
            {!!errors.role && <Text style={styles.errorText}>{errors.role}</Text>}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CONTEXT</Text>

          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <FileText size={16} color={colors.mutedForeground} />
              <Text style={styles.inputLabel}>Memory Note *</Text>
            </View>
            <TextInput
              style={[styles.textArea, submitted && !!errors.memoryNote && styles.inputError]}
              placeholder="How did you meet? What did you talk about?"
              placeholderTextColor={colors.mutedForeground}
              value={formData.memoryNote}
              onChangeText={(text) => {
                setFormData({ ...formData, memoryNote: text })
                touch('memoryNote', text)
              }}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!loading}
            />
            {!!errors.memoryNote && <Text style={styles.errorText}>{errors.memoryNote}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <FolderOpen size={16} color={colors.mutedForeground} />
              <Text style={styles.inputLabel}>Event Folder *</Text>
            </View>
            <TouchableOpacity
              style={styles.dropdownTrigger}
              onPress={() => !loading && setFolderDropdownOpen((v) => !v)}
              activeOpacity={0.8}
            >
              <Text style={formData.eventFolderId ? styles.dropdownValueText : styles.dropdownPlaceholderText}>
                {formData.eventFolderId
                  ? eventFolders.find((f: EventFolder) => f.id === formData.eventFolderId)?.name ?? 'Select folder'
                  : 'Select event folder'}
              </Text>
              <ChevronDown size={16} color={colors.mutedForeground} />
            </TouchableOpacity>

            {folderDropdownOpen && (
              <View style={styles.dropdownList}>
                <ScrollView
                  scrollEnabled
                  nestedScrollEnabled
                  showsVerticalScrollIndicator={true}
                  style={styles.dropdownScroll}
                >
                  {eventFolders.map((folder: EventFolder, index: number) => {
                    const isSelected = formData.eventFolderId === folder.id
                    const isLast = index === eventFolders.length - 1
                    return (
                      <TouchableOpacity
                        key={folder.id}
                        style={[
                          styles.dropdownItem,
                          isSelected && styles.dropdownItemSelected,
                          isLast && styles.dropdownItemLast,
                        ]}
                        onPress={() => {
                          setFormData({ ...formData, eventFolderId: folder.id })
                          setFolderDropdownOpen(false)
                          if (submitted) setErrors((prev) => ({ ...prev, eventFolderId: null }))
                        }}
                      >
                        <Text style={[styles.dropdownItemText, isSelected && styles.dropdownItemTextSelected]}>
                          {folder.name}
                        </Text>
                        {isSelected && <Check size={16} color={colors.primary} />}
                      </TouchableOpacity>
                    )
                  })}
                </ScrollView>
              </View>
            )}
            {!!errors.eventFolderId && <Text style={styles.errorText}>{errors.eventFolderId}</Text>}
          </View>
        </View>

        {/* ✅ Save button with loader */}
        <Button
          onPress={handleSubmit}
          disabled={loading}
          style={styles.submitButton}
        >
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primaryForeground} />
              <Text style={styles.loadingText}>Saving...</Text>
            </View>
          ) : (
            'Save Contact'
          )}
        </Button>
      </ScrollView>
    </SafeAreaView>
  )
}

// ==============================
// Contact Saved Screen
// ==============================
export function ContactSavedScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.successContent}>
        <View style={styles.successIcon}>
          <Check size={40} color={colors.accentForeground} />
        </View>
        <Text style={styles.successTitle}>Contact Saved!</Text>
        <Text style={styles.successText}>You'll never forget this connection</Text>
        <View style={styles.successButtons}>
          <Button onPress={() => router.push('/AddContact')}>Add Another Contact</Button>
          <Button variant="secondary" onPress={() => router.push('/(tabs)')}>
            Go to Home
          </Button>
        </View>
      </View>
    </SafeAreaView>
  )
}

// ==============================
// Contact Details Screen
// ==============================
export function ContactDetailsScreen() {
  const { contactId: paramContactId } = useLocalSearchParams<{ contactId: string }>()
  const { contacts, eventFolders, selectedContactId, deleteContact, updateContact } = useAppStore()
  const [isDeleting, setIsDeleting] = useState(false)
  const [savingToPhone, setSavingToPhone] = useState(false) // ✅ loader for save to phone
  const [photoLoading, setPhotoLoading] = useState(false)  // ✅ loader for photo update
  // ✅ local preview state so photo shows immediately after update
  const contactId = paramContactId || selectedContactId
  const contact = contacts.find((c: Contact) => c.id === contactId)
  const [previewPhoto, setPreviewPhoto] = useState<string | undefined>(contact?.photo)
  const event = contact ? eventFolders.find((e: EventFolder) => e.id === contact.eventFolderId) : null

  if (!contact && !isDeleting) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.emptyText}>Contact not found</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (!contact) return <SafeAreaView style={styles.container} />

  const pickImage = async () => {
    Alert.alert('Change Contact Photo', 'Choose how you want to update the photo', [
      {
        text: 'Take Photo',
        onPress: async () => {
          const permission = await ImagePicker.requestCameraPermissionsAsync()
          if (!permission.granted) return
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.8,
          })
          if (!result.canceled) {
            // ✅ Show local URI immediately
            setPreviewPhoto(result.assets[0].uri)
            setPhotoLoading(true)
            try {
              const url = await uploadImage(result.assets[0].uri)
              setPreviewPhoto(url)
              await updateContact(contact.id, { photo: url })
            } catch (err) {
              setPreviewPhoto(contact.photo) // revert on failure
              Alert.alert('Upload failed', 'Could not update photo')
            } finally {
              setPhotoLoading(false)
            }
          }
        },
      },
      {
        text: 'Choose from Gallery',
        onPress: async () => {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
          if (!permission.granted) return
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.8,
          })
          if (!result.canceled) {
            // ✅ Show local URI immediately
            setPreviewPhoto(result.assets[0].uri)
            setPhotoLoading(true)
            try {
              const url = await uploadImage(result.assets[0].uri)
              setPreviewPhoto(url)
              await updateContact(contact.id, { photo: url })
            } catch (err) {
              setPreviewPhoto(contact.photo) // revert on failure
              Alert.alert('Upload failed', 'Could not update photo')
            } finally {
              setPhotoLoading(false)
            }
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  const handleDelete = () => {
    Alert.alert('Delete Contact', 'Are you sure you want to delete this contact?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setIsDeleting(true)
          await deleteContact(contact.id)
          router.back()
        },
      },
    ])
  }

  const handleSaveToPhone = async () => {
  if (savingToPhone) return
  setSavingToPhone(true)
  try {
    const { status } = await Contacts.requestPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your contacts in settings.')
      return
    }

    const nameParts = contact.fullName.trim().split(' ')
    const firstName = nameParts[0]
    const lastName = nameParts.slice(1).join(' ') || undefined

    const contactData: Contacts.Contact = {
      contactType: Contacts.ContactTypes.Person,
      name: contact.fullName,
      firstName,
      lastName,
      jobTitle: contact.role || undefined,
      note: contact.memoryNote || undefined,
      // ✅ Only label + number — extra fields crash on Android
      phoneNumbers: contact.phoneNumber
        ? [{ label: 'mobile', number: contact.phoneNumber }]
        : undefined,
      // ✅ Removed image — Cloudinary URLs crash expo-contacts
    }

    const savedId = await Contacts.addContactAsync(contactData)
    if (savedId) {
      Alert.alert(
        '✅ Saved!',
        `${contact.fullName} has been saved to your phone contacts.`,
        [{ text: 'Great!' }]
      )
    }
  } catch (err) {
    console.error('Save to phone error:', err)
    Alert.alert('Error', 'Failed to save contact to phone. Please try again.')
  } finally {
    setSavingToPhone(false)
  }
}

  const displayPhoto = previewPhoto ?? contact.photo

  return (
    <SafeAreaView style={styles.container}>
      {/* ✅ Full screen loader while deleting */}
      {isDeleting && (
        <View style={styles.fullScreenLoader}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.fullScreenLoaderText}>Deleting contact...</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.detailHeader}>
          <IconButton
            icon={<ArrowLeft size={20} color={colors.foreground} />}
            onPress={() => router.back()}
          />
          <IconButton icon={<MoreVertical size={20} color={colors.foreground} />} />
        </View>

        <View style={styles.profileSection}>
          <TouchableOpacity onPress={pickImage} activeOpacity={0.85} disabled={photoLoading}>
            <View style={styles.contactImageWrapper}>
              {photoLoading ? (
                // ✅ Spinner while photo is uploading
                <View style={[styles.avatarCircle, styles.photoLoadingCircle]}>
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              ) : displayPhoto ? (
                <Image
                  source={{ uri: displayPhoto }}
                  style={{ width: 112, height: 112, borderRadius: 56 }}
                />
              ) : (
                <Avatar name={contact.fullName} size={112} />
              )}
              <View style={styles.contactCameraButton}>
                <Camera size={16} color="#fff" />
              </View>
            </View>
          </TouchableOpacity>
          <Text style={styles.profileName}>{contact.fullName}</Text>
          {!!contact.role && <Text style={styles.profileRole}>{contact.role}</Text>}
        </View>

        <View style={styles.infoCards}>
          {!!contact.phoneNumber && (
            <Card style={styles.infoCard}>
              <View style={styles.infoCardRow}>
                <View style={styles.infoIcon}>
                  <Phone size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>{contact.phoneNumber}</Text>
                </View>
              </View>
            </Card>
          )}

          {!!contact.memoryNote && (
            <Card style={styles.infoCard}>
              <View style={styles.infoCardRow}>
                <View style={styles.infoIcon}>
                  <FileText size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>Memory Note</Text>
                  <Text style={styles.infoValueLong}>{contact.memoryNote}</Text>
                </View>
              </View>
            </Card>
          )}

          {!!event && (
            <Card style={styles.infoCard}>
              <View style={styles.infoCardRow}>
                <View style={styles.infoIcon}>
                  <FolderOpen size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Event</Text>
                  <Text style={styles.infoValue}>{event.name}</Text>
                </View>
              </View>
            </Card>
          )}

          <Card style={styles.infoCard}>
            <View style={styles.infoCardRow}>
              <View style={styles.infoIcon}>
                <Calendar size={20} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.infoLabel}>Saved</Text>
                <Text style={styles.infoValue}>{formatDate(contact.createdAt)}</Text>
              </View>
            </View>
          </Card>
        </View>

        <View style={styles.actions}>
          {/* ✅ Save to Phone button with loader */}
          <Button
            onPress={handleSaveToPhone}
            disabled={savingToPhone}
            icon={
              savingToPhone
                ? <ActivityIndicator size="small" color={colors.primaryForeground} />
                : <Download size={20} color={colors.primaryForeground} />
            }
          >
            {savingToPhone ? 'Saving to Phone...' : 'Save to Phone Contacts'}
          </Button>

          <View style={styles.actionRow}>
            <Button variant="secondary" style={styles.actionHalf}>
              <View style={styles.actionContent}>
                <Pencil size={16} color={colors.secondaryForeground} />
                <Text style={styles.actionText}>Edit</Text>
              </View>
            </Button>

            <Button
              variant="secondary"
              style={{ ...styles.actionHalf, ...styles.deleteButton }}
              onPress={handleDelete}
            >
              <View style={styles.actionContent}>
                <Trash2 size={16} color={colors.destructive} />
                <Text style={{ ...styles.actionText, color: colors.destructive }}>Delete</Text>
              </View>
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 40 },
  centerContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  photoUpload: { alignSelf: 'center', marginBottom: spacing.xxl },
  contactImageWrapper: {
    width: 112,
    height: 112,
    borderRadius: 56,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  avatarCircle: { width: 112, height: 112, borderRadius: 56, overflow: 'hidden' },
  photoLoadingCircle: {
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactCameraButton: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3a3a3a',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#ffffff',
  },
  section: { paddingHorizontal: spacing.xl, marginBottom: spacing.xl },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.mutedForeground,
    letterSpacing: 0.5,
    marginBottom: spacing.lg,
  },
  inputContainer: { marginBottom: spacing.lg },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  inputLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  countryPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    minWidth: 80,
  },
  countryFlag: { fontSize: 18 },
  countryCode: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  phoneInput: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.foreground,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  digitCounter: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
    paddingRight: spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  modalClose: {
    fontSize: fontSize.base,
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.foreground,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  countryItemSelected: { backgroundColor: colors.primaryOpacity10 },
  countryItemFlag: { fontSize: 20 },
  countryItemName: { flex: 1, fontSize: fontSize.base, color: colors.foreground },
  countryItemCode: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginRight: spacing.sm,
  },
  errorText: {
    fontSize: fontSize.xs,
    color: colors.destructive,
    marginTop: 4,
    marginLeft: 4,
  },
  inputError: {
    borderWidth: 1,
    borderColor: colors.destructive,
  },
  textArea: {
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    fontSize: fontSize.base,
    color: colors.foreground,
    minHeight: 100,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
  },
  dropdownPlaceholderText: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  dropdownValueText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  dropdownList: {
    marginTop: 4,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dropdownScroll: { maxHeight: 160 },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemLast: { borderBottomWidth: 0 },
  dropdownItemSelected: { backgroundColor: colors.primaryOpacity10 },
  dropdownItemText: { fontSize: fontSize.base, color: colors.foreground },
  dropdownItemTextSelected: {
    fontWeight: fontWeight.medium,
    color: colors.primary,
  },
  submitButton: { marginHorizontal: spacing.xl, marginTop: spacing.lg },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.primaryForeground,
  },
  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  successTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  successText: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
    marginBottom: spacing.xxl,
  },
  successButtons: { width: '100%', gap: spacing.md },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  profileSection: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xxl,
  },
  profileName: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  profileRole: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  infoCards: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  infoCard: { padding: spacing.lg },
  infoCardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  infoValueLong: {
    fontSize: fontSize.base,
    color: colors.foreground,
    lineHeight: 22,
  },
  emptyText: { fontSize: fontSize.base, color: colors.mutedForeground },
  actions: { paddingHorizontal: spacing.xl, gap: spacing.md },
  actionRow: { flexDirection: 'row', gap: spacing.md },
  actionHalf: { flex: 1, height: 48 },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.secondaryForeground,
  },
  deleteButton: { backgroundColor: colors.destructiveOpacity10 },
  fullScreenLoader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    gap: spacing.md,
  },
  fullScreenLoaderText: {
    color: '#fff',
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
  },
})