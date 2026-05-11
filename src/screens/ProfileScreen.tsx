import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, Modal } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useTranslation } from 'react-i18next'
import {
  ChevronRight, User, Settings, HelpCircle, LogOut,
  FolderOpen, Users, Bell, Shield, MessageCircle, Camera, X, Check,
} from 'lucide-react-native'

import { useAppStore } from '../store/useAppStore'
import { uploadImage, apiUpdateProfile } from '../services/api'
import { spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Card, Avatar, Button, Input } from '../components'
import { useTheme } from '../context/ThemeContext'

interface SettingsItemProps {
  icon: React.ReactNode
  label: string
  value?: string
  onPress?: () => void
  variant?: 'default' | 'danger'
  colors: any
}

function SettingsItem({ icon, label, value, onPress, variant = 'default', colors }: SettingsItemProps) {
  const iconBgColor = variant === 'danger' ? colors.destructiveOpacity10 : colors.primaryOpacity10
  const textColor = variant === 'danger' ? colors.destructive : colors.foreground

  return (
    <TouchableOpacity
      style={[styles.settingsItem, { backgroundColor: colors.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.settingsIcon, { backgroundColor: iconBgColor }]}>{icon}</View>
      <View style={styles.settingsInfo}>
        <Text style={[styles.settingsLabel, { color: textColor }]}>{label}</Text>
        {value && <Text style={[styles.settingsValue, { color: colors.mutedForeground }]}>{value}</Text>}
      </View>
      <ChevronRight size={20} color={colors.mutedForeground} />
    </TouchableOpacity>
  )
}

export default function ProfileScreen() {
  const { colors } = useTheme()
  const { t } = useTranslation()
  const { user, contacts, eventFolders, setAuthenticated, setUser, unreadCount, addNotification } = useAppStore()
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [editName, setEditName] = useState(user?.name || '')
  const [editEmail, setEditEmail] = useState(user?.email || '')
  const [editPhoto, setEditPhoto] = useState<string | undefined>(user?.avatar)
  const [saving, setSaving] = useState(false)

  const handleLogout = () => {
    Alert.alert(t('logout'), t('logOutConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('logout'),
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem('token')
          await AsyncStorage.removeItem('user')
          setAuthenticated(false)
          setUser(null)
          router.replace('/onboarding')
        },
      },
    ])
  }

  const pickPhoto = async () => {
    Alert.alert('Update Photo', 'Choose how you want to add a photo', [
      {
        text: t('takePhoto'),
        onPress: async () => {
          const permission = await ImagePicker.requestCameraPermissionsAsync()
          if (!permission.granted) return Alert.alert(t('permissionNeeded'))
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.8,
          })
          if (!result.canceled) setEditPhoto(result.assets[0].uri)
        },
      },
      {
        text: t('chooseGallery'),
        onPress: async () => {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
          if (!permission.granted) return Alert.alert(t('permissionNeeded'))
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.8,
          })
          if (!result.canceled) setEditPhoto(result.assets[0].uri)
        },
      },
      { text: t('cancel'), style: 'cancel' },
    ])
  }

  const handleSaveProfile = async () => {
    if (!editName.trim()) return Alert.alert('Name is required')
    setSaving(true)
    try {
      let avatarUrl = user?.avatar
      if (editPhoto && editPhoto !== user?.avatar && !editPhoto.startsWith('http')) {
        avatarUrl = await uploadImage(editPhoto)
      }
      const serverRes = await apiUpdateProfile({
        name: editName.trim(),
        email: editEmail.trim(),
        avatar: avatarUrl,
      })
      console.log('apiUpdateProfile response:', JSON.stringify(serverRes))
      const updatedUser = {
        id: user?.id || '1',
        name: editName.trim(),
        email: editEmail.trim(),
        avatar: avatarUrl,
      }
      setUser(updatedUser)
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser))
      addNotification({
        title: 'Profile Updated',
        message: 'Your profile has been updated successfully',
        type: 'profile',
      })
      setEditModalVisible(false)
      Alert.alert('Success', 'Profile updated!')
    } catch (err) {
      console.log('Profile save error:', err)
      Alert.alert('Error', 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const openEditModal = () => {
    setEditName(user?.name || '')
    setEditEmail(user?.email || '')
    setEditPhoto(user?.avatar)
    setEditModalVisible(true)
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {t('profile')}
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/Notifications')}
            style={styles.bellButton}
          >
            <Bell size={24} color={colors.foreground} />
            {unreadCount > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.destructive }]}>
                <Text style={styles.badgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <Card style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.profileRow}>
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.profilePhoto} />
            ) : (
              <Avatar name={user?.name} size={64} />
            )}
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.foreground }]}>
                {user?.name || 'User'}
              </Text>
              <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>
                {user?.email || 'user@example.com'}
              </Text>
            </View>
          </View>

          <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              style={styles.stat}
              onPress={() => router.push('/AllContacts')}
              activeOpacity={0.7}
            >
              <View style={styles.statInner}>
                <Users size={16} color={colors.primary} />
                <Text style={[styles.statNumber, { color: colors.foreground }]}>
                  {contacts.length}
                </Text>
              </View>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                {t('contacts')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.stat}
              onPress={() => router.push('/(tabs)/explore')}
              activeOpacity={0.7}
            >
              <View style={styles.statInner}>
                <FolderOpen size={16} color={colors.primary} />
                <Text style={[styles.statNumber, { color: colors.foreground }]}>
                  {eventFolders.length}
                </Text>
              </View>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                {t('events')}
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            {t('account')}
          </Text>
          <Card style={[styles.settingsCard, { backgroundColor: colors.card }]}>
            <SettingsItem
              colors={colors}
              icon={<User size={20} color={colors.primary} />}
              label={t('editProfile')}
              value={t('nameEmailPhoto')}
              onPress={openEditModal}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingsItem
              colors={colors}
              icon={<Bell size={20} color={colors.primary} />}
              label={t('notifications')}
              value={unreadCount > 0 ? `${unreadCount} ${t('unread')}` : t('allCaughtUp')}
              onPress={() => router.push('/Notifications')}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingsItem
              colors={colors}
              icon={<Shield size={20} color={colors.primary} />}
              label={t('privacy')}
              value={t('dataPermissions')}
              onPress={() => router.push('/Privacy')}
            />
          </Card>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            {t('support')}
          </Text>
          <Card style={[styles.settingsCard, { backgroundColor: colors.card }]}>
            <SettingsItem
              colors={colors}
              icon={<HelpCircle size={20} color={colors.primary} />}
              label={t('helpCenter')}
              value={t('faqsGuides')}
              onPress={() => router.push('/HelpCenter')}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingsItem
              colors={colors}
              icon={<MessageCircle size={20} color={colors.primary} />}
              label={t('contactUs')}
              value={t('getInTouch')}
              onPress={() => router.push('/ContactUs')}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingsItem
              colors={colors}
              icon={<Settings size={20} color={colors.primary} />}
              label={t('appSettings')}
              value={t('themeLanguage')}
              onPress={() => router.push('/AppSettings')}
            />
          </Card>
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <Card style={[styles.settingsCard, { backgroundColor: colors.card }]}>
            <SettingsItem
              colors={colors}
              icon={<LogOut size={20} color={colors.destructive} />}
              label={t('logout')}
              variant="danger"
              onPress={handleLogout}
            />
          </Card>
        </View>

        <Text style={[styles.version, { color: colors.mutedForeground }]}>
          FrenFile v1.0.0
        </Text>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <X size={24} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                {t('editProfile')}
              </Text>
              <TouchableOpacity onPress={handleSaveProfile} disabled={saving}>
                <Check size={24} color={saving ? colors.mutedForeground : colors.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalContent}>
              <TouchableOpacity style={styles.photoContainer} onPress={pickPhoto} activeOpacity={0.85}>
                <View style={styles.photoWrapper}>
                  {editPhoto ? (
                    <Image source={{ uri: editPhoto }} style={styles.editPhoto} />
                  ) : (
                    <Avatar name={editName || 'U'} size={100} />
                  )}
                  <View style={[styles.cameraButton, { backgroundColor: colors.primary, borderColor: colors.background }]}>
                    <Camera size={16} color={colors.primaryForeground} />
                  </View>
                </View>
                <Text style={[styles.changePhotoText, { color: colors.primary }]}>
                  {t('changePhoto')}
                </Text>
              </TouchableOpacity>

              <View style={styles.fields}>
                <Input
                  label="Full Name"
                  placeholder="Your name"
                  value={editName}
                  onChangeText={setEditName}
                  icon={<User size={16} color={colors.mutedForeground} />}
                />
                <Input
                  label="Email"
                  placeholder="your@email.com"
                  value={editEmail}
                  onChangeText={setEditEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <Button onPress={handleSaveProfile} style={styles.saveButton}>
                {saving ? t('saving') : `${t('save')} Changes`}
              </Button>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  headerTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
  },
  bellButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: fontWeight.bold,
  },
  profileCard: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    padding: spacing.xl,
    borderRadius: borderRadius.xxl,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  profilePhoto: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
  },
  profileEmail: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: spacing.xl,
    paddingTop: spacing.xl,
    borderTopWidth: 1,
  },
  stat: { flex: 1, alignItems: 'center' },
  statInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  statNumber: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
  },
  statLabel: { fontSize: fontSize.sm },
  section: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  settingsCard: { padding: 0, overflow: 'hidden' },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
  settingsIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsInfo: { flex: 1 },
  settingsLabel: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
  },
  settingsValue: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginLeft: 72,
  },
  version: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
  },
  modalContent: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  photoWrapper: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  editPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  changePhotoText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  fields: { gap: spacing.md },
  saveButton: { marginTop: spacing.lg },
})