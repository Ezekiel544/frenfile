import React, { createContext, useContext, useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n'

type Language = 'en' | 'fr' | 'es' | 'pt' | 'ar' | 'yo' | 'ig' | 'ha'

const languageNames: Record<Language, string> = {
  en: 'English',
  fr: 'French',
  es: 'Spanish',
  pt: 'Portuguese',
  ar: 'Arabic',
  yo: 'Yoruba',
  ig: 'Igbo',
  ha: 'Hausa',
}

type LanguageContextType = {
  language: Language
  languageName: string
  setLanguage: (lang: Language) => void
  availableLanguages: { code: Language; name: string }[]
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  languageName: 'English',
  setLanguage: () => {},
  availableLanguages: [],
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')

  useEffect(() => {
    AsyncStorage.getItem('app_language').then((saved) => {
      if (saved && saved in languageNames) {
        const lang = saved as Language
        setLanguageState(lang)
        i18n.changeLanguage(lang)
      }
    })
  }, [])

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang)
    i18n.changeLanguage(lang) // ← this updates ALL screens instantly
    await AsyncStorage.setItem('app_language', lang)
  }

  return (
    <LanguageContext.Provider value={{
      language,
      languageName: languageNames[language],
      setLanguage,
      availableLanguages: Object.entries(languageNames).map(([code, name]) => ({
        code: code as Language,
        name,
      })),
    }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => useContext(LanguageContext)