import React, { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Linking, Alert, TextInput, Modal,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import {
  ArrowLeft, Shield, Lock, Eye, Trash2, HelpCircle,
  MessageCircle, Settings, Bell, Moon, Globe, ChevronRight,
  Mail, Phone, ExternalLink, Check, X,
} from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '../store/useAppStore'
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Card, IconButton, Button } from '../components'
import { useLanguage } from '../context/LanguageContext'

function ScreenHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <View style={styles.header}>
      <IconButton
        icon={<ArrowLeft size={20} color={colors.foreground} />}
        onPress={onBack || (() => router.back())}
      />
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={{ width: 40 }} />
    </View>
  )
}

function SettingRow({
  icon, label, value, onPress, right, variant = 'default',
}: {
  icon: React.ReactNode
  label: string
  value?: string
  onPress?: () => void
  right?: React.ReactNode
  variant?: 'default' | 'danger'
}) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.rowIcon, { backgroundColor: variant === 'danger' ? colors.destructiveOpacity10 : colors.primaryOpacity10 }]}>
        {icon}
      </View>
      <View style={styles.rowInfo}>
        <Text style={[styles.rowLabel, variant === 'danger' && { color: colors.destructive }]}>{label}</Text>
        {value && <Text style={styles.rowValue}>{value}</Text>}
      </View>
      {right || (onPress && <ChevronRight size={20} color={colors.mutedForeground} />)}
    </TouchableOpacity>
  )
}

// ==============================
// Privacy Screen
// ==============================
export function PrivacyScreen() {
  const { t } = useTranslation()
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true)
  const [backupEnabled, setBackupEnabled] = useState(false)
  const { contacts, eventFolders, clearNotifications } = useAppStore()

  const handleDeleteData = () => {
    Alert.alert(
      t('privacy.deleteTitle'),
      t('privacy.deleteMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('privacy.deleteConfirm'),
          style: 'destructive',
          onPress: () => {
            clearNotifications()
            Alert.alert(t('privacy.deleteDone'), t('privacy.deleteDoneMessage'))
          },
        },
      ]
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title={t('privacy')} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.dataPermissions')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<Eye size={20} color={colors.primary} />}
              label={t('privacy.analytics')}
              value={t('privacy.analyticsValue')}
              right={
                <Switch
                  value={analyticsEnabled}
                  onValueChange={setAnalyticsEnabled}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              }
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<Lock size={20} color={colors.primary} />}
              label={t('privacy.cloudBackup')}
              value={t('privacy.cloudBackupValue')}
              right={
                <Switch
                  value={backupEnabled}
                  onValueChange={setBackupEnabled}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              }
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.yourData')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<Shield size={20} color={colors.primary} />}
              label={t('privacy.dataSummary')}
              value={`${contacts.length} ${t('contacts')} · ${eventFolders.length} ${t('events')}`}
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<Trash2 size={20} color={colors.destructive} />}
              label={t('privacy.deleteAll')}
              value={t('privacy.deleteAllValue')}
              onPress={handleDeleteData}
              variant="danger"
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.legal')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<ExternalLink size={20} color={colors.primary} />}
              label={t('privacy.privacyPolicy')}
              onPress={() => Linking.openURL('https://frenfile.app/privacy')}
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<ExternalLink size={20} color={colors.primary} />}
              label={t('privacy.termsOfService')}
              onPress={() => Linking.openURL('https://frenfile.app/terms')}
            />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

// ==============================
// Help Center Screen
// ==============================
export function HelpCenterScreen() {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState<number | null>(null)

  const faqs = [
    { q: t('faq.q1'), a: t('faq.a1') },
    { q: t('faq.q2'), a: t('faq.a2') },
    { q: t('faq.q3'), a: t('faq.a3') },
    { q: t('faq.q4'), a: t('faq.a4') },
    { q: t('faq.q5'), a: t('faq.a5') },
    { q: t('faq.q6'), a: t('faq.a6') },
    { q: t('faq.q7'), a: t('faq.a7') },
  ]

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title={t('helpCenter')} />

        <View style={styles.helpHero}>
          <HelpCircle size={40} color={colors.primary} />
          <Text style={styles.helpHeroTitle}>{t('help.heroTitle')}</Text>
          <Text style={styles.helpHeroText}>{t('help.heroText')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('help.faqTitle')}</Text>
          <Card style={styles.card}>
            {faqs.map((faq, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.faqRow}
                  onPress={() => setExpanded(expanded === index ? null : index)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.faqQuestion}>{faq.q}</Text>
                  <ChevronRight
                    size={18}
                    color={colors.mutedForeground}
                    style={{ transform: [{ rotate: expanded === index ? '90deg' : '0deg' }] }}
                  />
                </TouchableOpacity>
                {expanded === index && (
                  <Text style={styles.faqAnswer}>{faq.a}</Text>
                )}
                {index < faqs.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('help.stillNeedHelp')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<Mail size={20} color={colors.primary} />}
              label={t('help.emailSupport')}
              value="support@frenfile.app"
              onPress={() => Linking.openURL('mailto:support@frenfile.app')}
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<MessageCircle size={20} color={colors.primary} />}
              label={t('help.liveChat')}
              value={t('help.liveChatValue')}
              onPress={() => router.push('/ContactUs')}
            />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

// ==============================
// Contact Us Screen
// ==============================
export function ContactUsScreen() {
  const { t } = useTranslation()
  const { user } = useAppStore()
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState<string>('General')
  const [sent, setSent] = useState(false)

  const categories = [
    t('contactUs.catGeneral'),
    t('contactUs.catBug'),
    t('contactUs.catFeature'),
    t('contactUs.catAccount'),
    t('contactUs.catOther'),
  ]

  const handleSend = () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert(t('contactUs.missingInfo'), t('contactUs.missingInfoText'))
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScreenHeader title={t('contactUs')} />
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Check size={40} color={colors.primaryForeground} />
          </View>
          <Text style={styles.successTitle}>{t('contactUs.sent')}</Text>
          <Text style={styles.successText}>
            {t('contactUs.sentText', { email: user?.email || t('contactUs.yourEmail') })}
          </Text>
          <Button onPress={() => router.back()} style={{ marginTop: spacing.xl }}>
            {t('contactUs.goBack')}
          </Button>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title={t('contactUs')} />

        <View style={styles.contactHero}>
          <MessageCircle size={40} color={colors.primary} />
          <Text style={styles.helpHeroTitle}>{t('contactUs.heroTitle')}</Text>
          <Text style={styles.helpHeroText}>{t('contactUs.heroText')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('contactUs.quickContact')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<Mail size={20} color={colors.primary} />}
              label={t('contactUs.emailUs')}
              value="support@frenfile.app"
              onPress={() => Linking.openURL('mailto:support@frenfile.app')}
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<Phone size={20} color={colors.primary} />}
              label="WhatsApp"
              value="+1 (555) 000-0000"
              onPress={() => Linking.openURL('https://wa.me/15550000000')}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('contactUs.sendMessage')}</Text>

          <Text style={styles.inputLabel}>{t('contactUs.category')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.categoryChipText, category === cat && styles.categoryChipTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.inputLabel}>{t('contactUs.subject')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('contactUs.subjectPlaceholder')}
            placeholderTextColor={colors.mutedForeground}
            value={subject}
            onChangeText={setSubject}
          />

          <Text style={styles.inputLabel}>{t('contactUs.message')}</Text>
          <TextInput
            style={styles.textArea}
            placeholder={t('contactUs.messagePlaceholder')}
            placeholderTextColor={colors.mutedForeground}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          <Button onPress={handleSend} style={{ marginTop: spacing.lg }}>
            {t('contactUs.sendButton')}
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

// ==============================
// App Settings Screen
// ==============================
export function AppSettingsScreen() {
  const { t } = useTranslation()
  const [darkMode, setDarkMode] = useState(false)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [contactReminders, setContactReminders] = useState(false)
  const [langModalVisible, setLangModalVisible] = useState(false)

  const { language, languageName, setLanguage, availableLanguages } = useLanguage()

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title={t('appSettings')} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.appearance')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<Moon size={20} color={colors.primary} />}
              label={t('settings.darkMode')}
              value={t('settings.darkModeValue')}
              right={
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              }
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<Globe size={20} color={colors.primary} />}
              label={t('settings.language')}
              value={languageName}
              onPress={() => setLangModalVisible(true)}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.notifications')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<Bell size={20} color={colors.primary} />}
              label={t('settings.pushNotifications')}
              value={t('settings.pushNotificationsValue')}
              right={
                <Switch
                  value={pushNotifications}
                  onValueChange={setPushNotifications}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              }
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<Bell size={20} color={colors.primary} />}
              label={t('settings.contactReminders')}
              value={t('settings.contactRemindersValue')}
              right={
                <Switch
                  value={contactReminders}
                  onValueChange={setContactReminders}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              }
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
          <Card style={styles.card}>
            <SettingRow
              icon={<Settings size={20} color={colors.primary} />}
              label={t('settings.appVersion')}
              value="FrenFile v1.0.0"
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<ExternalLink size={20} color={colors.primary} />}
              label={t('settings.rateApp')}
              value={t('settings.rateAppValue')}
              onPress={() => Linking.openURL('https://apps.apple.com')}
            />
            <View style={styles.divider} />
            <SettingRow
              icon={<ExternalLink size={20} color={colors.primary} />}
              label={t('settings.shareApp')}
              value={t('settings.shareAppValue')}
              onPress={() => Alert.alert(t('settings.shareApp'), t('settings.shareAppSoon'))}
            />
          </Card>
        </View>
      </ScrollView>

      {/* Language Picker Modal */}
      <Modal visible={langModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setLangModalVisible(false)}>
                <X size={24} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('settings.selectLanguage')}</Text>
              <View style={{ width: 24 }} />
            </View>
            <ScrollView>
              {availableLanguages.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={styles.langItem}
                  onPress={() => {
                    setLanguage(lang.code)
                    setLangModalVisible(false)
                  }}
                >
                  <Text style={styles.langText}>{lang.name}</Text>
                  {language === lang.code && <Check size={18} color={colors.primary} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 60 },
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
  section: { paddingHorizontal: spacing.xl, marginBottom: spacing.xl },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.mutedForeground,
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  card: { padding: 0, overflow: 'hidden' },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowInfo: { flex: 1 },
  rowLabel: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
  },
  rowValue: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 72,
  },
  helpHero: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  contactHero: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  helpHeroTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  helpHeroText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    gap: spacing.md,
  },
  faqQuestion: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    flex: 1,
  },
  faqAnswer: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    lineHeight: 22,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  inputLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    fontSize: fontSize.base,
    color: colors.foreground,
  },
  textArea: {
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    fontSize: fontSize.base,
    color: colors.foreground,
    minHeight: 140,
  },
  categoryScroll: { marginBottom: spacing.md },
  categoryChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primaryOpacity10,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    fontWeight: fontWeight.medium,
  },
  categoryChipTextActive: { color: colors.primary },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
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
    textAlign: 'center',
    lineHeight: 24,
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
    maxHeight: '60%',
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  langItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  langText: {
    fontSize: fontSize.base,
    color: colors.foreground,
  },
})