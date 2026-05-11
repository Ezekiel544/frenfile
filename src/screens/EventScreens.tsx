import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  ArrowLeft,
  Plus,
  MapPin,
  Calendar,
  Users,
  ChevronRight,
  FolderOpen,
  MoreVertical,
  Check,
  Camera,
  Trash2,
  Star,
  Image as ImageIcon,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';

import { useAppStore } from '../store/useAppStore';
import { EventFolder, Contact } from '../types';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors';
import { Button, Card, Avatar, IconButton, Input } from '../components';
import { uploadImage } from '../services/api';

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateToString(date: Date) {
  // Returns YYYY-MM-DD for storage
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ==============================
// Date Picker Button Component
// ==============================
function DatePickerField({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string
  value: Date
  onChange: (date: Date) => void
  disabled?: boolean
}) {
  const [show, setShow] = useState(false);

  const handleChange = (_: any, selectedDate?: Date) => {
    // On Android the picker closes itself, on iOS we keep it open
    if (Platform.OS === 'android') setShow(false);
    if (selectedDate) onChange(selectedDate);
  };

  return (
    <View style={dateStyles.container}>
      <Text style={dateStyles.label}>{label}</Text>
      <TouchableOpacity
        style={dateStyles.button}
        onPress={() => setShow(true)}
        activeOpacity={0.8}
        disabled={disabled}
      >
        <Calendar size={18} color={colors.primary} />
        <Text style={dateStyles.valueText}>
          {value.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </Text>
      </TouchableOpacity>

      {/* Android — inline picker shown on demand */}
      {show && Platform.OS === 'android' && (
        <DateTimePicker
          value={value}
          mode="date"
          display="default"
          onChange={handleChange}
          maximumDate={new Date(2100, 11, 31)}
          minimumDate={new Date(2000, 0, 1)}
        />
      )}

      {/* iOS — picker inside a modal with Done button */}
      {Platform.OS === 'ios' && (
        <Modal visible={show} transparent animationType="slide">
          <View style={dateStyles.modalOverlay}>
            <View style={dateStyles.modalSheet}>
              <View style={dateStyles.modalHeader}>
                <Text style={dateStyles.modalTitle}>Select Date</Text>
                <TouchableOpacity onPress={() => setShow(false)}>
                  <Text style={dateStyles.doneButton}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={value}
                mode="date"
                display="spinner"
                onChange={handleChange}
                maximumDate={new Date(2100, 11, 31)}
                minimumDate={new Date(2000, 0, 1)}
                style={{ height: 200 }}
              />
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const dateStyles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 4,
  },
  valueText: {
    fontSize: fontSize.base,
    color: colors.foreground,
    fontWeight: fontWeight.medium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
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
  doneButton: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
});

// ==============================
// Events List Screen
// ==============================
export default function EventsScreen() {
  const { eventFolders, activeEventId, setSelectedEvent, setActiveEvent, getContactsByEvent } = useAppStore();
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>{t('eventFolders')}</Text>
            <Text style={styles.headerSubtitle}>{t('organizeByEvent')}</Text>
          </View>
          <IconButton
            icon={<Plus size={20} color={colors.foreground} />}
            onPress={() => router.push('/CreateEvent')}
          />
        </View>

        {eventFolders.length > 0 ? (
          <View style={styles.eventsList}>
            {eventFolders.map((event: EventFolder) => {
              const contactCount = getContactsByEvent(event.id).length;
              const isActive = event.id === activeEventId;
              return (
                <Card
                  key={event.id}
                  style={isActive ? { ...styles.eventCard, ...styles.eventCardActive } : styles.eventCard}
                  onPress={() => {
                    setSelectedEvent(event.id);
                    router.push({ pathname: '/EventDetails', params: { eventId: event.id } });
                  }}
                >
                  <View style={styles.eventRow}>
                    {event.photo ? (
                      <Image source={{ uri: event.photo }} style={styles.eventThumb} />
                    ) : (
                      <View style={isActive ? { ...styles.eventIcon, ...styles.eventIconActive } : styles.eventIcon}>
                        <FolderOpen size={24} color={isActive ? colors.primaryForeground : colors.primary} />
                      </View>
                    )}
                    <View style={styles.eventInfo}>
                      <View style={styles.eventNameRow}>
                        <Text style={styles.eventName} numberOfLines={1}>{event.name}</Text>
                        {isActive && (
                          <View style={styles.activeBadge}>
                            <Text style={styles.activeBadgeText}>{t('activeEvent')}</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.eventMeta}>
                        <View style={styles.eventMetaItem}>
                          <Calendar size={14} color={colors.mutedForeground} />
                          <Text style={styles.eventMetaText}>{formatDate(event.date)}</Text>
                        </View>
                        {!!event.location && (
                          <View style={styles.eventMetaItem}>
                            <MapPin size={14} color={colors.mutedForeground} />
                            <Text style={styles.eventMetaText} numberOfLines={1}>{event.location}</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.eventMetaItem}>
                        <Users size={14} color={colors.mutedForeground} />
                        <Text style={styles.eventMetaText}>{contactCount} {t('contacts')}</Text>
                      </View>
                    </View>
                    <TouchableOpacity style={styles.checkButton} onPress={() => setActiveEvent(event.id)}>
                      {isActive ? <Check size={20} color={colors.primary} /> : <View style={styles.checkCircle} />}
                    </TouchableOpacity>
                  </View>
                </Card>
              );
            })}
          </View>
        ) : (
          <Card variant="dashed" style={styles.emptyState}>
            <FolderOpen size={48} color={colors.mutedForeground} />
            <Text style={styles.emptyTitle}>{t('noEvents')}</Text>
            <Text style={styles.emptyText}>{t('createEventPrompt')}</Text>
            <Button
              onPress={() => router.push('/CreateEvent')}
              icon={<Plus size={16} color={colors.primaryForeground} />}
              style={{ marginTop: spacing.lg }}
            >
              {t('newFolder')}
            </Button>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ==============================
// Create Event Screen
// ==============================
export function CreateEventScreen() {
  const { addEventFolder } = useAppStore();
  const { t } = useTranslation();
  const [photo, setPhoto] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  // ✅ Date stored as a Date object, not a string
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [formData, setFormData] = useState({ name: '', location: '', description: '' });

  const pickImage = async () => {
    Alert.alert(t('addEventPhoto'), t('choosePhotoMethod'), [
      {
        text: t('takePhoto'),
        onPress: async () => {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) { Alert.alert(t('permissionNeeded'), t('cameraPermissionText')); return; }
          const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [16, 9], quality: 0.8 });
          if (!result.canceled) setPhoto(result.assets[0].uri);
        },
      },
      {
        text: t('chooseGallery'),
        onPress: async () => {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permission.granted) { Alert.alert(t('permissionNeeded'), t('galleryPermissionText')); return; }
          const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [16, 9], quality: 0.8 });
          if (!result.canceled) setPhoto(result.assets[0].uri);
        },
      },
      { text: t('cancel'), style: 'cancel' },
    ]);
  };

  const handleSubmit = async () => {
    if (loading) return;
    setLoading(true);
    try {
      let photoUrl = undefined;
      if (photo) {
        try {
          photoUrl = await uploadImage(photo);
          setPhoto(photoUrl);
        } catch (err) {
          Alert.alert(t('uploadFailed'), t('uploadFailedText'));
        }
      }
      await addEventFolder({
        name: formData.name,
        date: formatDateToString(selectedDate), // ✅ convert Date to YYYY-MM-DD string for storage
        location: formData.location || undefined,
        description: formData.description || undefined,
        photo: photoUrl,
      });
      router.back();
    } catch (err) {
      Alert.alert('Error', 'Failed to create folder');
    } finally {
      setLoading(false);
    }
  };

  const isValid = formData.name.trim().length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.createHeader}>
          <IconButton
            icon={<ArrowLeft size={20} color={colors.foreground} />}
            onPress={() => router.back()}
          />
          <Text style={styles.createHeaderTitle}>{t('createEventFolder')}</Text>
          <View style={{ width: 40 }} />
        </View>

        <TouchableOpacity style={styles.photoUpload} onPress={pickImage} activeOpacity={0.85} disabled={loading}>
          {photo ? (
            <View style={styles.photoPreviewWrapper}>
              <Image source={{ uri: photo }} style={styles.photoPreview} />
              <View style={styles.photoOverlay} />
              <View style={styles.cameraOverlayButton}>
                <Camera size={16} color="#ffffff" />
              </View>
            </View>
          ) : (
            <View style={styles.photoPlaceholder}>
              <Camera size={32} color={colors.mutedForeground} />
              <Text style={styles.photoPlaceholderText}>{t('addEventPhoto')}</Text>
              <Text style={styles.photoPlaceholderSub}>{t('tapToAddPhoto')}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.form}>
          <Input
            label={t('eventName')}
            placeholder={t('eventNamePlaceholder')}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            editable={!loading}
          />

          {/* ✅ Native date picker replacing the old text input */}
          <DatePickerField
            label={t('eventDate')}
            value={selectedDate}
            onChange={setSelectedDate}
            disabled={loading}
          />

          <Input
            label={t('locationOptional')}
            placeholder={t('locationPlaceholder')}
            value={formData.location}
            onChangeText={(text) => setFormData({ ...formData, location: text })}
            editable={!loading}
          />
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('descriptionOptional')}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('descriptionPlaceholder')}
              placeholderTextColor={colors.mutedForeground}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              multiline numberOfLines={4} textAlignVertical="top"
              editable={!loading}
            />
          </View>

          <Button
            onPress={handleSubmit}
            disabled={!isValid || loading}
            style={{ marginTop: spacing.xl }}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.primaryForeground} />
                <Text style={styles.loadingText}>{t('saving')}</Text>
              </View>
            ) : (
              t('createFolder')
            )}
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ==============================
// Event Details Screen
// ==============================
export function EventDetailsScreen() {
  const { eventId: paramEventId } = useLocalSearchParams<{ eventId: string }>();
  const {
    eventFolders, selectedEventId, activeEventId,
    setSelectedContact, setActiveEvent, getContactsByEvent,
    updateEventFolder, deleteEventFolder,
  } = useAppStore();
  const { t } = useTranslation();

  const [menuVisible, setMenuVisible] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const eventId = paramEventId || selectedEventId;
  const event = eventFolders.find((e: EventFolder) => e.id === eventId);
  const contacts = event ? getContactsByEvent(event.id) : [];
  const isActive = event?.id === activeEventId;

  const [previewPhoto, setPreviewPhoto] = useState<string | undefined>(event?.photo);

  const pickImage = async () => {
    Alert.alert(t('changePhoto'), t('choosePhotoMethod'), [
      {
        text: t('takePhoto'),
        onPress: async () => {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) return Alert.alert(t('permissionNeeded'));
          const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.85 });
          if (!result.canceled && event) {
            setPreviewPhoto(result.assets[0].uri);
            setPhotoLoading(true);
            try {
              const url = await uploadImage(result.assets[0].uri);
              setPreviewPhoto(url);
              await updateEventFolder(event.id, { photo: url });
            } catch (err) {
              setPreviewPhoto(event.photo);
              Alert.alert(t('uploadFailed'), t('uploadFailedText'));
            } finally {
              setPhotoLoading(false);
            }
          }
        },
      },
      {
        text: t('chooseGallery'),
        onPress: async () => {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permission.granted) return Alert.alert(t('permissionNeeded'));
          const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.85 });
          if (!result.canceled && event) {
            setPreviewPhoto(result.assets[0].uri);
            setPhotoLoading(true);
            try {
              const url = await uploadImage(result.assets[0].uri);
              setPreviewPhoto(url);
              await updateEventFolder(event.id, { photo: url });
            } catch (err) {
              setPreviewPhoto(event.photo);
              Alert.alert(t('uploadFailed'), t('uploadFailedText'));
            } finally {
              setPhotoLoading(false);
            }
          }
        },
      },
      { text: t('cancel'), style: 'cancel' },
    ]);
  };

  const handleSetActive = () => {
    if (event) setActiveEvent(event.id);
    setMenuVisible(false);
  };

  const handleChangePhoto = () => {
    setMenuVisible(false);
    setTimeout(() => pickImage(), 300);
  };

  const handleDelete = () => {
    setMenuVisible(false);
    if (!event) return;
    Alert.alert(
      'Delete Folder',
      `Are you sure you want to delete "${event.name}"? All contacts in this folder will also be removed.`,
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            setDeleteLoading(true);
            try {
              await deleteEventFolder(event.id);
              router.back();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete folder');
              setDeleteLoading(false);
            }
          },
        },
      ]
    );
  };

  if (!event) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.emptyText}>{t('eventNotFound')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const displayPhoto = previewPhoto ?? event.photo;

  return (
    <SafeAreaView style={styles.container}>
      {deleteLoading && (
        <View style={styles.fullScreenLoader}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.fullScreenLoaderText}>Deleting folder...</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.detailsHeader}>
          <IconButton
            icon={<ArrowLeft size={20} color={colors.foreground} />}
            onPress={() => router.back()}
          />
          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => setMenuVisible(true)}
          >
            <MoreVertical size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <Card style={isActive ? { ...styles.eventInfoCard, ...styles.eventInfoCardActive } : styles.eventInfoCard}>
          <View style={styles.eventInfoHeader}>
            <TouchableOpacity
              onPress={pickImage}
              style={styles.iconContainer}
              activeOpacity={0.85}
              disabled={photoLoading}
            >
              {photoLoading ? (
                <View style={styles.cameraIconContainer}>
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              ) : displayPhoto ? (
                <View style={styles.imageWrapper}>
                  <View style={styles.imageClip}>
                    <Image source={{ uri: displayPhoto }} style={styles.eventPhotoSmall} resizeMode="cover" />
                    <View style={styles.photoSmallOverlay} />
                  </View>
                  <View style={styles.overlayCameraButton}>
                    <Camera size={12} color="#ffffff" />
                  </View>
                </View>
              ) : (
                <View style={styles.cameraIconContainer}>
                  <Camera size={28} color={colors.primary} />
                </View>
              )}
            </TouchableOpacity>

            {!isActive ? (
              <Button
                variant="secondary"
                onPress={() => setActiveEvent(event.id)}
                style={{ height: 36, paddingHorizontal: spacing.md }}
              >
                {t('setActive')}
              </Button>
            ) : (
              <View style={styles.activeBadgeLarge}>
                <Text style={styles.activeBadgeText}>{t('activeEvent')}</Text>
              </View>
            )}
          </View>

          <Text style={styles.eventInfoTitle}>{event.name}</Text>
          <View style={styles.eventInfoMeta}>
            <View style={styles.eventMetaItem}>
              <Calendar size={16} color={colors.mutedForeground} />
              <Text style={styles.eventMetaText}>{formatDate(event.date)}</Text>
            </View>
            {!!event.location && (
              <View style={styles.eventMetaItem}>
                <MapPin size={16} color={colors.mutedForeground} />
                <Text style={styles.eventMetaText}>{event.location}</Text>
              </View>
            )}
            <View style={styles.eventMetaItem}>
              <Users size={16} color={colors.mutedForeground} />
              <Text style={styles.eventMetaText}>{contacts.length} {t('contacts')}</Text>
            </View>
          </View>
          {!!event.description && <Text style={styles.eventDescription}>{event.description}</Text>}
        </Card>

        <Button
          onPress={() => router.push({ pathname: '/AddContact', params: { eventId: event.id } })}
          icon={<Plus size={20} color={colors.primaryForeground} />}
          style={styles.addContactButton}
        >
          {t('addContactToEvent')}
        </Button>

        <View style={styles.contactsSection}>
          <Text style={styles.contactsSectionTitle}>
            {t('contacts')} ({contacts.length})
          </Text>
          {contacts.length > 0 ? (
            <View style={styles.contactsList}>
              {contacts.map((contact: Contact) => (
                <Card
                  key={contact.id}
                  style={styles.contactCard}
                  onPress={() => {
                    setSelectedContact(contact.id);
                    router.push({ pathname: '/ContactDetails', params: { contactId: contact.id } });
                  }}
                >
                  <View style={styles.contactRow}>
                    {contact.photo ? (
                      <Image source={{ uri: contact.photo }} style={styles.contactPhoto} />
                    ) : (
                      <Avatar name={contact.fullName} size={48} />
                    )}
                    <View style={styles.contactInfo}>
                      <Text style={styles.contactName} numberOfLines={1}>{contact.fullName}</Text>
                      <Text style={styles.contactRole} numberOfLines={1}>{contact.role}</Text>
                    </View>
                    <ChevronRight size={20} color={colors.mutedForeground} />
                  </View>
                  {!!contact.memoryNote && (
                    <Text style={styles.contactNote} numberOfLines={2}>{contact.memoryNote}</Text>
                  )}
                </Card>
              ))}
            </View>
          ) : (
            <Card variant="dashed" style={styles.emptyContacts}>
              <Users size={40} color={colors.mutedForeground} />
              <Text style={styles.emptyTitle}>{t('noContacts')}</Text>
              <Text style={styles.emptyText}>{t('addFirstContact')}</Text>
            </Card>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuSheet}>
            <View style={styles.menuHeader}>
              <FolderOpen size={18} color={colors.primary} />
              <Text style={styles.menuFolderName} numberOfLines={1}>
                {event.name}
              </Text>
            </View>

            <View style={styles.menuDivider} />

            {!isActive && (
              <>
                <TouchableOpacity style={styles.menuItem} onPress={handleSetActive}>
                  <View style={styles.menuIconBg}>
                    <Star size={18} color={colors.primary} />
                  </View>
                  <View style={styles.menuItemText}>
                    <Text style={styles.menuItemLabel}>{t('setActive')}</Text>
                    <Text style={styles.menuItemSub}>Make this your current event</Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.menuDivider} />
              </>
            )}

            <TouchableOpacity style={styles.menuItem} onPress={handleChangePhoto}>
              <View style={styles.menuIconBg}>
                <ImageIcon size={18} color={colors.primary} />
              </View>
              <View style={styles.menuItemText}>
                <Text style={styles.menuItemLabel}>{t('changePhoto')}</Text>
                <Text style={styles.menuItemSub}>Update the event photo</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
              <View style={[styles.menuIconBg, { backgroundColor: colors.destructiveOpacity10 }]}>
                <Trash2 size={18} color={colors.destructive} />
              </View>
              <View style={styles.menuItemText}>
                <Text style={[styles.menuItemLabel, { color: colors.destructive }]}>
                  {t('delete')} Folder
                </Text>
                <Text style={styles.menuItemSub}>Remove folder and all contacts</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuCancelButton}
              onPress={() => setMenuVisible(false)}
            >
              <Text style={styles.menuCancelText}>{t('cancel')}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 100 },
  centerContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xl,
  },
  headerTitle: { fontSize: fontSize['2xl'], fontWeight: fontWeight.semibold, color: colors.foreground },
  headerSubtitle: { fontSize: fontSize.sm, color: colors.mutedForeground, marginTop: spacing.xs },
  eventsList: { paddingHorizontal: spacing.xl, gap: spacing.md },
  eventCard: { padding: spacing.lg },
  eventCardActive: { borderColor: colors.primary, backgroundColor: colors.primaryOpacity10 },
  eventRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  eventThumb: { width: 48, height: 48, borderRadius: borderRadius.lg },
  eventIcon: { width: 48, height: 48, borderRadius: borderRadius.xl, backgroundColor: colors.primaryOpacity10, alignItems: 'center', justifyContent: 'center' },
  eventIconActive: { backgroundColor: colors.primary },
  eventInfo: { flex: 1 },
  eventNameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  eventName: { fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.foreground, flex: 1 },
  activeBadge: { backgroundColor: colors.primary, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: borderRadius.full },
  activeBadgeText: { fontSize: fontSize.xs, fontWeight: fontWeight.medium, color: colors.primaryForeground },
  eventMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.sm },
  eventMetaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  eventMetaText: { fontSize: fontSize.sm, color: colors.mutedForeground },
  checkButton: { padding: spacing.sm },
  checkCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.mutedForeground + '4D' },
  emptyState: { marginHorizontal: spacing.xl, alignItems: 'center', paddingVertical: spacing.xxxl },
  emptyTitle: { fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.foreground, marginTop: spacing.md },
  emptyText: { fontSize: fontSize.sm, color: colors.mutedForeground, marginTop: spacing.xs, textAlign: 'center' },
  createHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xl },
  createHeaderTitle: { fontSize: fontSize.xl, fontWeight: fontWeight.semibold, color: colors.foreground },
  photoUpload: { marginHorizontal: spacing.xl, marginBottom: spacing.xl },
  photoPreviewWrapper: { width: '100%', height: 180, borderRadius: borderRadius.xl, position: 'relative' },
  photoPreview: { width: '100%', height: 180, borderRadius: borderRadius.xl, overflow: 'hidden' },
  photoOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: borderRadius.xl },
  cameraOverlayButton: {
    position: 'absolute', bottom: spacing.sm, right: spacing.sm,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.background,
  },
  photoPlaceholder: {
    width: '100%', height: 180, borderRadius: borderRadius.xl,
    backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', gap: spacing.sm,
  },
  photoPlaceholderText: { fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.mutedForeground },
  photoPlaceholderSub: { fontSize: fontSize.sm, color: colors.mutedForeground },
  form: { paddingHorizontal: spacing.xl },
  inputContainer: { marginBottom: spacing.lg },
  inputLabel: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.foreground, marginBottom: spacing.sm },
  textArea: { backgroundColor: colors.secondary, borderRadius: borderRadius.xl, padding: spacing.lg, fontSize: fontSize.base, color: colors.foreground, minHeight: 100 },
  detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.lg },
  moreButton: {
    width: 40, height: 40,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.secondary,
  },
  eventInfoCard: { marginHorizontal: spacing.xl, marginBottom: spacing.xl, padding: spacing.xl, borderRadius: borderRadius.xxl },
  eventInfoCardActive: { borderColor: colors.primary, backgroundColor: colors.primaryOpacity10 },
  eventInfoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  iconContainer: { width: 80, height: 80, position: 'relative' },
  imageWrapper: { width: 64, height: 64, position: 'relative' },
  imageClip: { width: 64, height: 64, borderRadius: borderRadius.xl, overflow: 'hidden' },
  eventPhotoSmall: { width: 64, height: 64 },
  photoSmallOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.28)' },
  overlayCameraButton: {
    position: 'absolute', bottom: -4, right: -8,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#ffffff',
  },
  cameraIconContainer: { width: 64, height: 64, borderRadius: borderRadius.xl, backgroundColor: colors.primaryOpacity10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  activeBadgeLarge: { backgroundColor: colors.primary, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full },
  eventInfoTitle: { fontSize: fontSize['2xl'], fontWeight: fontWeight.semibold, color: colors.foreground, marginBottom: spacing.md },
  eventInfoMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginBottom: spacing.md },
  eventDescription: { fontSize: fontSize.sm, color: colors.mutedForeground, lineHeight: 20 },
  addContactButton: { marginHorizontal: spacing.xl, marginBottom: spacing.xl, height: 48 },
  contactsSection: { paddingHorizontal: spacing.xl },
  contactsSectionTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.foreground, marginBottom: spacing.lg },
  contactsList: { gap: spacing.md },
  contactCard: { padding: spacing.lg },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  contactPhoto: { width: 48, height: 48, borderRadius: 24 },
  contactInfo: { flex: 1 },
  contactName: { fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.foreground },
  contactRole: { fontSize: fontSize.sm, color: colors.mutedForeground },
  contactNote: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, fontSize: fontSize.sm, color: colors.mutedForeground, lineHeight: 20 },
  emptyContacts: { alignItems: 'center', paddingVertical: spacing.xxl },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  loadingText: { fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.primaryForeground },
  fullScreenLoader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    gap: spacing.md,
  },
  fullScreenLoaderText: { color: '#fff', fontSize: fontSize.base, fontWeight: fontWeight.medium },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  menuSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    overflow: 'hidden',
  },
  menuHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.xl },
  menuFolderName: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.foreground, flex: 1 },
  menuDivider: { height: 1, backgroundColor: colors.border },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.xl },
  menuIconBg: {
    width: 40, height: 40, borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryOpacity10, alignItems: 'center', justifyContent: 'center',
  },
  menuItemText: { flex: 1 },
  menuItemLabel: { fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.foreground },
  menuItemSub: { fontSize: fontSize.sm, color: colors.mutedForeground, marginTop: 2 },
  menuCancelButton: {
    margin: spacing.xl, padding: spacing.lg,
    backgroundColor: colors.secondary, borderRadius: borderRadius.xl, alignItems: 'center',
  },
  menuCancelText: { fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.foreground },
});