import i18n from 'i18next'
import en from './en.json'
import es from './es.json'

export const languages = ['es', 'en'] as const
export type Language = typeof languages[number]
const key = 'gg-lang'

export async function initLanguage() {
  let lng = navigator.language.startsWith('es') ? 'es' : 'en'
  try {
    const saved = localStorage.getItem(key)
    if (saved === 'es' || saved === 'en') lng = saved
  } catch { /* Storage can be disabled. */ }
  await i18n.init({ lng, resources: { es: { translation: es }, en: { translation: en } } })
  document.documentElement.lang = lng
  document.title = i18n.t('title')
}

export async function chooseLanguage(lng: Language) {
  await i18n.changeLanguage(lng)
  document.documentElement.lang = lng
  try { localStorage.setItem(key, lng) } catch { /* Keep the session choice. */ }
}
