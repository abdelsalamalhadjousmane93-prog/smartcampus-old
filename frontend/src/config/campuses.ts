import type { TranslationKey } from '../i18n/en'

export interface CampusSite {
  id: 'khouribga' | 'beni-mellal' | 'casablanca'
  nameKey: TranslationKey
  roleKey: TranslationKey
  textKey: TranslationKey
  /** City-level coordinates: replace them with the exact position of each building if needed. */
  lat: number
  lng: number
  main: boolean
}

/** Sites of the campus shown on the contact page map. The main campus comes first. */
export const campusSites: CampusSite[] = [
  { id: 'khouribga', nameKey: 'map.khouribga.name', roleKey: 'map.role.main', textKey: 'map.khouribga.text', lat: 32.8811, lng: -6.9063, main: true },
  { id: 'beni-mellal', nameKey: 'map.benimellal.name', roleKey: 'map.role.site', textKey: 'map.benimellal.text', lat: 32.3373, lng: -6.3498, main: false },
  { id: 'casablanca', nameKey: 'map.casablanca.name', roleKey: 'map.role.site', textKey: 'map.casablanca.text', lat: 33.5731, lng: -7.5898, main: false },
]
