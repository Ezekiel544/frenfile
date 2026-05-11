import React, { useState, useMemo } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { Search, ChevronRight, FolderOpen, X, Users } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'

import { useAppStore } from '../store/useAppStore'
import { Contact, EventFolder } from '../types'
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Card, Avatar } from '../components'

type RootStackParamList = {
  ContactDetails: { contactId: string }
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList>

export default function SearchScreen() {
  const navigation = useNavigation<NavigationProp>()
  const { contacts, eventFolders, searchContacts, setSelectedContact } = useAppStore()
  const { t } = useTranslation()

  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    if (!query.trim()) return []
    return searchContacts(query)
  }, [query, searchContacts])

  const showEmptyState = query.trim() && results.length === 0
  const showInitialState = !query.trim()

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('search')}</Text>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Search size={20} color={colors.mutedForeground} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={() => setQuery('')}>
              <X size={14} color={colors.foreground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Initial State */}
        {showInitialState && (
          <View style={styles.initialState}>
            <View style={styles.initialIcon}>
              <Search size={32} color={colors.mutedForeground} />
            </View>
            <Text style={styles.initialTitle}>{t('searchInitialTitle')}</Text>
            <Text style={styles.initialText}>{t('searchInitialText')}</Text>

            {/* Quick stats */}
            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <View style={styles.statContent}>
                  <View style={styles.statIcon}>
                    <Users size={20} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.statNumber}>{contacts.length}</Text>
                    <Text style={styles.statLabel}>{t('contacts')}</Text>
                  </View>
                </View>
              </Card>
              <Card style={styles.statCard}>
                <View style={styles.statContent}>
                  <View style={styles.statIcon}>
                    <FolderOpen size={20} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.statNumber}>{eventFolders.length}</Text>
                    <Text style={styles.statLabel}>{t('events')}</Text>
                  </View>
                </View>
              </Card>
            </View>
          </View>
        )}

        {/* Empty State */}
        {showEmptyState && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Users size={32} color={colors.mutedForeground} />
            </View>
            <Text style={styles.emptyTitle}>{t('searchNoResults')}</Text>
            <Text style={styles.emptyText}>
              {t('searchNoResultsText', { query })}
            </Text>
          </View>
        )}

        {/* Results */}
        {results.length > 0 && (
          <View style={styles.results}>
            <Text style={styles.resultsCount}>
              {t('searchResultsCount', { count: results.length })}
            </Text>

            <View style={styles.resultsList}>
              {results.map((contact: Contact) => {
                const event = eventFolders.find((e: EventFolder) => e.id === contact.eventFolderId)
                return (
                  <Card
                    key={contact.id}
                    style={styles.resultCard}
                    onPress={() => {
                      setSelectedContact(contact.id)
                      navigation.navigate('ContactDetails', { contactId: contact.id })
                    }}
                  >
                    <View style={styles.resultRow}>
                      <Avatar name={contact.fullName} size={48} />
                      <View style={styles.resultInfo}>
                        <Text style={styles.resultName} numberOfLines={1}>
                          {contact.fullName}
                        </Text>
                        <Text style={styles.resultRole} numberOfLines={1}>
                          {contact.role}
                        </Text>
                      </View>
                      <ChevronRight size={20} color={colors.mutedForeground} />
                    </View>
                    {event && (
                      <View style={styles.resultEvent}>
                        <FolderOpen size={12} color={colors.mutedForeground} />
                        <Text style={styles.resultEventText}>{event.name}</Text>
                      </View>
                    )}
                  </Card>
                )
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
    marginBottom: spacing.lg,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    height: 56,
    paddingHorizontal: spacing.lg,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.foreground,
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.mutedForeground + '33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialState: {
    paddingTop: 48,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  initialIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.xxl,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  initialTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  initialText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    textAlign: 'center',
    maxWidth: 280,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xxl,
    width: '100%',
  },
  statCard: {
    flex: 1,
    padding: spacing.lg,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
  },
  emptyState: {
    paddingTop: 48,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.xxl,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    textAlign: 'center',
    maxWidth: 280,
  },
  results: {
    paddingHorizontal: spacing.xl,
  },
  resultsCount: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginBottom: spacing.lg,
  },
  resultsList: {
    gap: spacing.md,
  },
  resultCard: {
    padding: spacing.lg,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  resultRole: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
  },
  resultEvent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resultEventText: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
  },
})