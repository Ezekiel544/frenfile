import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Modal } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Plus, MapPin, Calendar, ChevronRight, Users, FolderOpen, MoreVertical, Trash2, Star, Edit3 } from 'lucide-react-native'
import { Contact, EventFolder } from '../types'
import { useAppStore } from '../store/useAppStore'
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Button, Card, Avatar } from '../components'

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function HomeScreen() {
  const { t } = useTranslation()
  const {
    user,
    contacts,
    eventFolders,
    getActiveEvent,
    getContactsByEvent,
    setSelectedContact,
    setSelectedEvent,
    setActiveEvent,
    deleteEventFolder,
  } = useAppStore()

  const activeEvent = getActiveEvent()
  const activeEventContactCount = activeEvent ? getContactsByEvent(activeEvent.id).length : 0

  const recentContacts = [...contacts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  const [menuVisible, setMenuVisible] = useState(false)
  const [selectedFolder, setSelectedFolder] = useState<EventFolder | null>(null)
  const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 })

  const openMenu = (event: EventFolder) => {
    setSelectedFolder(event)
    setMenuVisible(true)
  }

  const handleSetActive = () => {
    if (selectedFolder) {
      setActiveEvent(selectedFolder.id)
    }
    setMenuVisible(false)
  }

  const handleEdit = () => {
    if (selectedFolder) {
      setSelectedEvent(selectedFolder.id)
      router.push({ pathname: '/EventDetails', params: { eventId: selectedFolder.id } })
    }
    setMenuVisible(false)
  }

  const handleDelete = () => {
    setMenuVisible(false)
    if (!selectedFolder) return
    Alert.alert(
      'Delete Folder',
      `Are you sure you want to delete "${selectedFolder.name}"? All contacts in this folder will also be removed.`,
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEventFolder(selectedFolder.id)
            } catch (err) {
              Alert.alert('Error', 'Failed to delete folder')
            }
          },
        },
      ]
    )
  }

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return t('goodMorning')
    if (hour < 18) return t('goodAfternoon')
    return t('goodEvening')
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.userName}>{user?.name || 'Welcome'}</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            style={styles.avatarButton}
          >
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.headerAvatar} />
            ) : (
              <Avatar name={user?.name} size={44} />
            )}
          </TouchableOpacity>
        </View>

        {/* Active Event Hero Card */}
        {activeEvent ? (
          <TouchableOpacity
            style={styles.heroCard}
            activeOpacity={0.9}
            onPress={() => {
              setSelectedEvent(activeEvent.id)
              router.push({ pathname: '/EventDetails', params: { eventId: activeEvent.id } })
            }}
          >
            <View style={styles.heroHeader}>
              {activeEvent.photo ? (
                <Image source={{ uri: activeEvent.photo }} style={styles.heroThumb} />
              ) : (
                <View style={styles.heroIcon}>
                  <FolderOpen size={24} color={colors.primaryForeground} />
                </View>
              )}
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>{t('activeEvent')}</Text>
              </View>
            </View>

            <Text style={styles.heroTitle}>{activeEvent.name}</Text>

            <View style={styles.heroMeta}>
              <View style={styles.heroMetaItem}>
                <Calendar size={16} color={colors.primaryForeground} />
                <Text style={styles.heroMetaText}>{formatDate(activeEvent.date)}</Text>
              </View>
              {activeEvent.location && (
                <View style={styles.heroMetaItem}>
                  <MapPin size={16} color={colors.primaryForeground} />
                  <Text style={styles.heroMetaText} numberOfLines={1}>
                    {activeEvent.location}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.heroFooter}>
              <View style={styles.heroMetaItem}>
                <Users size={16} color={colors.primaryForeground} />
                <Text style={styles.heroMetaText}>{activeEventContactCount} {t('contacts')}</Text>
              </View>
              <ChevronRight size={20} color={colors.primaryForeground} />
            </View>
          </TouchableOpacity>
        ) : (
          <Card
            variant="dashed"
            style={styles.emptyHeroCard}
            onPress={() => router.push('/CreateEvent')}
          >
            <View style={styles.emptyHeroContent}>
              <View style={styles.emptyHeroIcon}>
                <Plus size={24} color={colors.primary} />
              </View>
              <Text style={styles.emptyHeroTitle}>{t('noActiveEvent')}</Text>
              <Text style={styles.emptyHeroText}>{t('createEventPrompt')}</Text>
            </View>
          </Card>
        )}

        {/* Add Contact Button */}
        <Button
          onPress={() => router.push('/AddContact')}
          icon={<Plus size={20} color={colors.primaryForeground} />}
          style={styles.addButton}
        >
          {t('addContact')}
        </Button>

        {/* Recent Contacts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('recentContacts')}</Text>
            <TouchableOpacity onPress={() => router.push('/AllContacts')}>
              <Text style={styles.sectionLink}>{t('viewAll')}</Text>
            </TouchableOpacity>
          </View>

          {recentContacts.length > 0 ? (
            <View style={styles.contactsList}>
              {recentContacts.map((contact: Contact) => {
                const event = eventFolders.find((e: EventFolder) => e.id === contact.eventFolderId)
                return (
                  <Card
                    key={contact.id}
                    style={styles.contactCard}
                    onPress={() => {
                      setSelectedContact(contact.id)
                      router.push({ pathname: '/ContactDetails', params: { contactId: contact.id } })
                    }}
                  >
                    <View style={styles.contactRow}>
                      {contact.photo ? (
                        <Image source={{ uri: contact.photo }} style={styles.contactPhoto} />
                      ) : (
                        <Avatar name={contact.fullName} size={48} />
                      )}
                      <View style={styles.contactInfo}>
                        <Text style={styles.contactName} numberOfLines={1}>
                          {contact.fullName}
                        </Text>
                        <Text style={styles.contactRole} numberOfLines={1}>
                          {contact.role}
                        </Text>
                      </View>
                      <ChevronRight size={20} color={colors.mutedForeground} />
                    </View>
                    {event && (
                      <View style={styles.contactEvent}>
                        <FolderOpen size={12} color={colors.mutedForeground} />
                        <Text style={styles.contactEventText}>{event.name}</Text>
                      </View>
                    )}
                  </Card>
                )
              })}
            </View>
          ) : (
            <Card variant="dashed" style={styles.emptyState}>
              <Users size={40} color={colors.mutedForeground} />
              <Text style={styles.emptyTitle}>{t('noContacts')}</Text>
              <Text style={styles.emptyText}>Add your first contact to get started</Text>
            </Card>
          )}
        </View>

        {/* Event Folders Preview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('eventFolders')}</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.sectionLink}>{t('seeAll')}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.foldersScroll}>
            {eventFolders.slice(0, 4).map((event: EventFolder) => {
              const contactCount = getContactsByEvent(event.id).length
              const isActive = event.id === activeEvent?.id
              return (
                <Card
                  key={event.id}
                  style={isActive
                    ? { ...styles.folderCard, ...styles.folderCardActive }
                    : styles.folderCard
                  }
                  onPress={() => {
                    setSelectedEvent(event.id)
                    router.push({ pathname: '/EventDetails', params: { eventId: event.id } })
                  }}
                >
                  {/* Three dot menu button */}
                  <TouchableOpacity
                    style={styles.folderMenuButton}
                    onPress={(e) => {
                      e.stopPropagation()
                      openMenu(event)
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <MoreVertical size={14} color={colors.mutedForeground} />
                  </TouchableOpacity>

                  {event.photo ? (
                    <Image source={{ uri: event.photo }} style={styles.folderThumb} />
                  ) : (
                    <View style={isActive
                      ? { ...styles.folderIcon, ...styles.folderIconActive }
                      : styles.folderIcon
                    }>
                      <FolderOpen size={20} color={isActive ? colors.primaryForeground : colors.primary} />
                    </View>
                  )}
                  <Text style={styles.folderName} numberOfLines={1}>{event.name}</Text>
                  <Text style={styles.folderCount}>{contactCount} {t('contacts')}</Text>
                </Card>
              )
            })}

            <Card
              variant="dashed"
              style={styles.folderCard}
              onPress={() => router.push('/CreateEvent')}
            >
              <View style={styles.addFolderIcon}>
                <Plus size={20} color={colors.mutedForeground} />
              </View>
              <Text style={styles.addFolderText}>{t('newFolder')}</Text>
            </Card>
          </ScrollView>
        </View>
      </ScrollView>

      {/* Folder Options Modal */}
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
            {/* Folder name header */}
            <View style={styles.menuHeader}>
              <FolderOpen size={18} color={colors.primary} />
              <Text style={styles.menuFolderName} numberOfLines={1}>
                {selectedFolder?.name}
              </Text>
            </View>

            <View style={styles.menuDivider} />

            {/* Set as Active */}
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

            {/* View / Edit */}
            <TouchableOpacity style={styles.menuItem} onPress={handleEdit}>
              <View style={styles.menuIconBg}>
                <Edit3 size={18} color={colors.primary} />
              </View>
              <View style={styles.menuItemText}>
                <Text style={styles.menuItemLabel}>View Folder</Text>
                <Text style={styles.menuItemSub}>See contacts and details</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            {/* Delete */}
            <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
              <View style={[styles.menuIconBg, { backgroundColor: colors.destructiveOpacity10 }]}>
                <Trash2 size={18} color={colors.destructive} />
              </View>
              <View style={styles.menuItemText}>
                <Text style={[styles.menuItemLabel, { color: colors.destructive }]}>
                  {t('delete')} Folder
                </Text>
                <Text style={styles.menuItemSub}>Remove folder and all its contacts</Text>
              </View>
            </TouchableOpacity>

            {/* Cancel */}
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
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  greeting: { fontSize: fontSize.sm, color: colors.mutedForeground },
  userName: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  avatarButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  heroCard: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xxl,
    padding: spacing.xl,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroThumb: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.xl,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  heroBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    color: colors.primaryForeground,
  },
  heroTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    color: colors.primaryForeground,
    marginBottom: spacing.sm,
  },
  heroMeta: { flexDirection: 'row', gap: spacing.lg, marginBottom: spacing.lg },
  heroMetaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  heroMetaText: { fontSize: fontSize.sm, color: colors.primaryForeground, opacity: 0.9 },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyHeroCard: { marginHorizontal: spacing.xl, marginBottom: spacing.xl },
  emptyHeroContent: { alignItems: 'center', paddingVertical: spacing.lg },
  emptyHeroIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyHeroTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  emptyHeroText: { fontSize: fontSize.sm, color: colors.mutedForeground },
  addButton: { marginHorizontal: spacing.xl, marginBottom: spacing.xxl },
  section: { marginBottom: spacing.xxl },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  sectionLink: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.primary,
  },
  contactsList: { paddingHorizontal: spacing.xl, gap: spacing.md },
  contactCard: { padding: spacing.lg },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  contactPhoto: { width: 48, height: 48, borderRadius: 24 },
  contactInfo: { flex: 1 },
  contactName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  contactRole: { fontSize: fontSize.sm, color: colors.mutedForeground },
  contactEvent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  contactEventText: { fontSize: fontSize.xs, color: colors.mutedForeground },
  emptyState: {
    marginHorizontal: spacing.xl,
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginTop: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  foldersScroll: { paddingLeft: spacing.xl },
  folderCard: {
    width: 160,
    padding: spacing.lg,
    marginRight: spacing.md,
    position: 'relative',
  },
  folderCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryOpacity10,
  },
  folderMenuButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    zIndex: 10,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderThumb: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  folderIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  folderIconActive: { backgroundColor: colors.primary },
  folderName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  folderCount: { fontSize: fontSize.xs, color: colors.mutedForeground },
  addFolderIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  addFolderText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.mutedForeground,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  menuSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    overflow: 'hidden',
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  menuFolderName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
    flex: 1,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  menuIconBg: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemText: { flex: 1 },
  menuItemLabel: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  menuItemSub: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  menuCancelButton: {
    margin: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
  },
  menuCancelText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
})