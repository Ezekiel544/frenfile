import React, { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { useAppStore } from '../store/useAppStore'
import { colors, spacing, fontSize, fontWeight } from '../theme/colors'
import { Button, Input, IconButton } from '../components'
import { apiSignup, apiLogin } from '../services/api'

function AuthHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <IconButton
        icon={<ArrowLeft size={20} color={colors.foreground} />}
        onPress={onBack}
      />
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={{ width: 40 }} />
    </View>
  )
}

export function SignUpScreen() {
  const { setAuthenticated, setUser, addNotification } = useAppStore()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  const handleSubmit = async () => {
    if (loading) return
    setLoading(true)
    try {
      const data = await apiSignup(formData.name, formData.email, formData.password)
      if (data.token) {
        await AsyncStorage.setItem('token', data.token)
        await AsyncStorage.setItem('user', JSON.stringify(data.user))
        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          avatar: data.user.avatar,
        })
        setAuthenticated(true)
        addNotification({
          title: 'Account Created 🎉',
          message: `Welcome to FrenFile, ${data.user.name}! Start saving contacts.`,
          type: 'auth',
        })
        setTimeout(() => router.replace('/(tabs)'), 100)
      } else {
        alert(data.message || 'Signup failed')
      }
    } catch (err) {
      alert('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AuthHeader
            title="Create Account"
            onBack={() => router.replace('/onboarding')}
          />

          <View style={styles.logoSection}>
            <Text style={styles.logoText}>FrenFile</Text>
            <Text style={styles.logoSubtext}>Remember who matters</Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Full Name"
              placeholder="Your name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              editable={!loading}
            />
            <Input
              label="Email"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              editable={!loading}
            />
            <View>
              <Input
                label="Password"
                placeholder="Create a password"
                secureTextEntry={!showPassword}
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                editable={!loading}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={20} color={colors.mutedForeground} />
                ) : (
                  <Eye size={20} color={colors.mutedForeground} />
                )}
              </TouchableOpacity>
            </View>

            <Button
              onPress={handleSubmit}
              disabled={loading}
              style={{ marginTop: spacing.lg }}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={colors.primaryForeground} />
                  <Text style={styles.loadingText}>Creating Account...</Text>
                </View>
              ) : (
                'Create Account'
              )}
            </Button>
          </View>

          <TouchableOpacity
            style={styles.switchAuth}
            onPress={() => !loading && router.replace('/login')}
          >
            <Text style={styles.switchAuthText}>
              Already have an account?{' '}
              <Text style={styles.switchAuthBold}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export function LoginScreen() {
  const { setAuthenticated, setUser, addNotification } = useAppStore()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleSubmit = async () => {
    if (loading) return
    setLoading(true)
    try {
      const data = await apiLogin(formData.email, formData.password)
      if (data.token) {
        await AsyncStorage.setItem('token', data.token)

        const storedUserRaw = await AsyncStorage.getItem('user')
        const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : {}

        const mergedUser = {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          avatar: data.user.avatar || storedUser.avatar,
        }

        await AsyncStorage.setItem('user', JSON.stringify(mergedUser))
        setUser(mergedUser)
        setAuthenticated(true)
        addNotification({
          title: 'Welcome Back 👋',
          message: `You logged in as ${data.user.name}`,
          type: 'auth',
        })
        setTimeout(() => router.replace('/(tabs)'), 100)
      } else {
        alert(data.message || 'Login failed')
      }
    } catch (err) {
      alert('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AuthHeader
            title="Welcome Back"
            onBack={() => router.replace('/onboarding')}
          />

          <View style={styles.logoSection}>
            <Text style={styles.logoText}>FrenFile</Text>
            <Text style={styles.logoSubtext}>Remember who matters</Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Email"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              editable={!loading}
            />
            <View>
              <Input
                label="Password"
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                editable={!loading}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={20} color={colors.mutedForeground} />
                ) : (
                  <Eye size={20} color={colors.mutedForeground} />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.forgotPassword}
              disabled={loading}
            >
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </TouchableOpacity>

            <Button
              onPress={handleSubmit}
              disabled={loading}
              style={{ marginTop: spacing.md }}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={colors.primaryForeground} />
                  <Text style={styles.loadingText}>Signing In...</Text>
                </View>
              ) : (
                'Sign In'
              )}
            </Button>
          </View>

          <TouchableOpacity
            style={styles.switchAuth}
            onPress={() => !loading && router.replace('/signup')}
          >
            <Text style={styles.switchAuthText}>
              Don't have an account?{' '}
              <Text style={styles.switchAuthBold}>Sign up</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xxl,
    paddingTop: spacing.md,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoText: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  logoSubtext: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  form: { gap: spacing.md },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 44,
  },
  forgotPassword: { alignSelf: 'flex-end' },
  forgotPasswordText: {
    fontSize: fontSize.sm,
    color: colors.primary,
  },
  switchAuth: {
    marginTop: spacing.xxxl,
    alignItems: 'center',
  },
  switchAuthText: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  switchAuthBold: {
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },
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
})