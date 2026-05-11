import React, { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Users, FolderHeart, Camera } from 'lucide-react-native'

import { useAppStore } from '../store/useAppStore'
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../theme/colors'
import { Button } from '../components'

const { width } = Dimensions.get('window')

const slides = [
  {
    icon: Users,
    title: 'Remember people, not just their numbers',
    description: 'Save contacts with notes, event folders, and photos so you never forget who you met.',
  },
  {
    icon: FolderHeart,
    title: 'Organize by events',
    description: 'Create folders for weddings, conferences, church events, and more. Find anyone instantly.',
  },
  {
    icon: Camera,
    title: 'Add context that matters',
    description: 'Capture a quick selfie, add notes about how you met, and never lose a meaningful connection.',
  },
]

export function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const { setOnboardingComplete } = useAppStore()

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1)
    } else {
      setOnboardingComplete()
      router.replace('/signup')
    }
  }

  const handleSkip = () => {
    setOnboardingComplete()
    router.replace('/signup')
  }

  const { icon: Icon, title, description } = slides[currentSlide]

  return (
    <SafeAreaView style={styles.container}>
      {/* Skip button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Icon size={48} color={colors.primary} strokeWidth={1.5} />
        </View>

        {/* Text */}
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>

      {/* Navigation */}
      <View style={styles.navigation}>
        {/* Dots */}
        <View style={styles.dots}>
          {slides.map((_, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setCurrentSlide(index)}
              style={[
                styles.dot,
                index === currentSlide && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          <Button onPress={handleNext}>
            {currentSlide === slides.length - 1 ? 'Get Started' : 'Continue'}
          </Button>

          {currentSlide === slides.length - 1 && (
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => {
                setOnboardingComplete()
                router.replace('/login')
              }}
            >
              <Text style={styles.loginText}>
                Already have an account?{' '}
                <Text style={styles.loginTextBold}>Sign in</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingVertical: spacing.md,
  },
  skipText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
    textAlign: 'center',
    marginBottom: spacing.lg,
    maxWidth: 280,
    lineHeight: 32,
  },
  description: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
  navigation: {
    paddingBottom: spacing.xxl,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  buttons: {
    gap: spacing.md,
  },
  loginButton: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  loginTextBold: {
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
})