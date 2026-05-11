import React from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { ArrowLeft, Bell, User, FolderOpen, Users, Shield, Trash2 } from 'lucide-react-native'
import { useAppStore } from '../store/useAppStore'
import { AppNotification } from '../types'
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Card, IconButton } from '../components'

function timeAgo(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (mins > 0) return `${mins}m ago`
  return 'Just now'
}

function NotifIcon({ type }: { type: AppNotification['type'] }) {
  const iconMap = {
    contact: <Users size={20} color={colors.primary} />,
    event: <FolderOpen size={20} color={colors.primary} />,
    profile: <User size={20} color={colors.primary} />,
    auth: <Shield size={20} color={colors.primary} />,
    system: <Bell size={20} color={colors.primary} />,
  }
  return (
    <View style={styles.notifIcon}>
      {iconMap[type]}
    </View>
  )
}

export default function NotificationsScreen() {
  const { notifications, markAllRead, markOneRead, clearNotifications } = useAppStore()

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <IconButton
          icon={<ArrowLeft size={20} color={colors.foreground} />}
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity onPress={clearNotifications}>
          <Trash2 size={20} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {/* Mark all read */}
      {notifications.some(n => !n.read) && (
        <TouchableOpacity style={styles.markAllRow} onPress={markAllRead}>
          <Text style={styles.markAllText}>Mark all as read</Text>
        </TouchableOpacity>
      )}

      {notifications.length > 0 ? (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => markOneRead(item.id)}
              activeOpacity={0.8}
            >
              <Card style={[styles.notifCard, !item.read ? styles.notifCardUnread : {}]}>
                <View style={styles.notifRow}>
                  <NotifIcon type={item.type} />
                  <View style={styles.notifContent}>
                    <View style={styles.notifTitleRow}>
                      <Text style={styles.notifTitle}>{item.title}</Text>
                      {!item.read && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.notifMessage}>{item.message}</Text>
                    <Text style={styles.notifTime}>{timeAgo(item.createdAt)}</Text>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Bell size={48} color={colors.mutedForeground} />
          <Text style={styles.emptyTitle}>No notifications yet</Text>
          <Text style={styles.emptyText}>
            Activity like saving contacts or creating events will show up here
          </Text>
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
  markAllRow: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    alignItems: 'flex-end',
  },
  markAllText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 40,
    gap: spacing.md,
  },
  notifCard: { padding: spacing.lg },
  notifCardUnread: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryOpacity10,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  notifIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifContent: { flex: 1 },
  notifTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  notifTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  notifMessage: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    lineHeight: 20,
    marginBottom: 4,
  },
  notifTime: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 20,
  },
})