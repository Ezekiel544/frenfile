import React from 'react'
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native'
import { colors, borderRadius, spacing, fontSize, fontWeight } from '../theme/colors'

// Button Component
interface ButtonProps {
  children: React.ReactNode
  onPress?: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  icon?: React.ReactNode
}

export function Button({ 
  children, 
  onPress, 
  variant = 'primary', 
  disabled,
  style,
  icon 
}: ButtonProps) {
  const getBackgroundColor = () => {
    if (disabled) return colors.muted
    switch (variant) {
      case 'primary': return colors.primary
      case 'secondary': return colors.secondary
      case 'ghost': return 'transparent'
      case 'destructive': return colors.destructive
      default: return colors.primary
    }
  }

  const getTextColor = () => {
    if (disabled) return colors.mutedForeground
    switch (variant) {
      case 'primary': return colors.primaryForeground
      case 'secondary': return colors.secondaryForeground
      case 'ghost': return colors.foreground
      case 'destructive': return colors.destructiveForeground
      default: return colors.primaryForeground
    }
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor: getBackgroundColor() },
        style,
      ]}
      activeOpacity={0.8}
    >
      {icon && <View style={{ marginRight: spacing.sm }}>{icon}</View>}
      <Text style={[styles.buttonText, { color: getTextColor() }]}>
        {children}
      </Text>
    </TouchableOpacity>
  )
}

// Input Component
interface InputProps extends TextInputProps {
  label?: string
  icon?: React.ReactNode
}

export function Input({ label, icon, style, ...props }: InputProps) {
  return (
    <View style={styles.inputContainer}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={styles.inputWrapper}>
        {icon && <View style={styles.inputIcon}>{icon}</View>}
        <TextInput
          style={[
            styles.input,
            icon ? { paddingLeft: 48 } : null,
            style as TextStyle,
          ]}
          placeholderTextColor={colors.mutedForeground}
          {...props}
        />
      </View>
    </View>
  )
}

// Card Component
interface CardProps {
  children: React.ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  variant?: 'default' | 'outlined' | 'dashed'
}

export function Card({ children, onPress, style, variant = 'default' }: CardProps) {
  const cardStyle = [
    styles.card,
    variant === 'outlined' && styles.cardOutlined,
    variant === 'dashed' && styles.cardDashed,
    style,
  ]

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={cardStyle} activeOpacity={0.7}>
        {children}
      </TouchableOpacity>
    )
  }

  return <View style={cardStyle}>{children}</View>
}

// Avatar Component
interface AvatarProps {
  source?: string
  name?: string
  size?: number
  style?: StyleProp<ViewStyle>
}

export function Avatar({ source, name, size = 48, style }: AvatarProps) {
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        style,
      ]}
    >
      {source ? (
        <Image
          source={{ uri: source }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
          }}
        />
      ) : (
        <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{initials}</Text>
      )}
    </View>
  )
}

// Icon Button
interface IconButtonProps {
  icon: React.ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function IconButton({ icon, onPress, style }: IconButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.iconButton, style]}
      activeOpacity={0.7}
    >
      {icon}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  // Button
  button: {
    height: 56,
    borderRadius: borderRadius.xxl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  buttonText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
  },

  // Input
  inputContainer: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  inputWrapper: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: [{ translateY: -10 }],
    zIndex: 1,
  },
  input: {
    height: 56,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.base,
    color: colors.foreground,
  },

  // Card
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardOutlined: {
    backgroundColor: 'transparent',
  },
  cardDashed: {
    backgroundColor: colors.secondary + '4D',
    borderStyle: 'dashed',
  },

  // Avatar
  avatar: {
    backgroundColor: colors.primaryOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarText: {
    color: colors.primary,
    fontWeight: fontWeight.medium,
  },

  // Icon Button
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
})