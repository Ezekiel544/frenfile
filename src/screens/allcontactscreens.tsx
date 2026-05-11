import React, { useState, useMemo } from 'react'
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { ArrowLeft, ChevronRight, FolderOpen, Clock, ArrowDownAZ } from 'lucide-react-native'
import { Contact, EventFolder } from '../types'
import { useAppStore } from '../store/useAppStore'
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Card, Avatar, IconButton } from '../components'

type SortMode = 'recent' | 'alphabetical'

export default function AllContactsScreen() {
  const { contacts, eventFolders, setSelectedContact } = useAppStore()
  const [sortMode, setSortMode] = useState<SortMode>('recent')

  const sorted = useMemo(() => {
    const copy = [...contacts]
    if (sortMode === 'alphabetical') {
      return copy.sort((a, b) => a.fullName.localeCompare(b.fullName))
    }
    return copy.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [contacts, sortMode])

  const renderContact = ({ item: contact }: { item: Contact }) => {
    const event = eventFolders.find((e: EventFolder) => e.id === contact.eventFolderId)
    return (
      <Card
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
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <IconButton
          icon={<ArrowLeft size={20} color={colors.foreground} />}
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>All Contacts</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.sortRow}>
        <Text style={styles.countText}>{contacts.length} contacts</Text>
        <View style={styles.sortToggle}>
          <TouchableOpacity
            style={[styles.sortBtn, sortMode === 'recent' && styles.sortBtnActive]}
            onPress={() => setSortMode('recent')}
          >
            <Clock size={14} color={sortMode === 'recent' ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.sortBtnText, sortMode === 'recent' && styles.sortBtnTextActive]}>
              Recent
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortBtn, sortMode === 'alphabetical' && styles.sortBtnActive]}
            onPress={() => setSortMode('alphabetical')}
          >
            <ArrowDownAZ size={14} color={sortMode === 'alphabetical' ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.sortBtnText, sortMode === 'alphabetical' && styles.sortBtnTextActive]}>
              A – Z
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {sorted.length > 0 ? (
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          renderItem={renderContact}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No contacts yet</Text>
          <Text style={styles.emptyText}>Head back and add your first contact</Text>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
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
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  countText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
  },
  sortToggle: {
    flexDirection: 'row',
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.full,
    padding: 3,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  sortBtnActive: {
    backgroundColor: colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  sortBtnText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    fontWeight: fontWeight.medium,
  },
  sortBtnTextActive: { color: colors.primary },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 40,
    gap: spacing.md,
  },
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
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  emptyText: { fontSize: fontSize.sm, color: colors.mutedForeground },
})