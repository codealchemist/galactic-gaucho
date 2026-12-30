import { useState } from 'preact/hooks'
import i18n from 'i18next'
import { chooseLanguage, languages, type Language } from '../i18n/languages'

export function Welcome() {
  const [language, setLanguage] = useState(i18n.language)
  const t = i18n.getFixedT(language)
  const title = t('title')
  async function select(lng: Language) {
    await chooseLanguage(lng)
    setLanguage(lng)
  }
  return <main>
    <div id="landscape" role="img" aria-label={t('scene')} />
    <div class="languages" role="group" aria-label={t('language')}>
      {languages.map(lng => <button key={lng} type="button" lang={lng}
        aria-pressed={language === lng} onClick={() => select(lng)}>{t(lng)}</button>)}
    </div>
    <header>
      <h1>{title.slice(0, -1)}<span>{title.slice(-1)}
        <svg aria-hidden="true" viewBox="-60 -30 120 50" stroke="#1D1726" strokeWidth={3}>
          <path d="M-22 -6 L-16 -20 0 -26 16 -20 22 -6Z" fill="#4FF0D2"/>
          <path d="M-56 0 L-40 -8 0 -11 40 -8 56 0 40 8 0 11 -40 8Z" fill="#9AA3B2"/>
          {[-28,0,28].map(x => <circle key={x} cx={x} cy={3} r={5} fill="#4FF0D2"/>)}
        </svg>
      </span></h1>
      <p>{t('tagline')}</p>
    </header>
  </main>
}
