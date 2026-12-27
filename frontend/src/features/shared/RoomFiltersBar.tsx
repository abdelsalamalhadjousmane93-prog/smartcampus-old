import { RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { SelectField } from '../../components/ui/SelectField'
import { TextField } from '../../components/ui/TextField'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n/en'
import { ROOM_TYPES } from '../../types/booking'
import type { Equipment, RoomType } from '../../types/booking'
import { emptyRoomFilters } from './roomFilters'
import type { RoomFilterState } from './roomFilters'

interface RoomFiltersBarProps {
  value: RoomFilterState
  equipment: Equipment[]
  onChange: (value: RoomFilterState) => void
}

export function RoomFiltersBar({ value, equipment, onChange }: RoomFiltersBarProps) {
  const { t } = useI18n()
  const update = (patch: Partial<RoomFilterState>) => onChange({ ...value, ...patch })
  const toggleEquipment = (id: number) =>
    update({ equipment: value.equipment.includes(id) ? value.equipment.filter((item) => item !== id) : [...value.equipment, id] })

  return (
    <section aria-label={t('common.search')} className="rounded-2xl bg-white p-6 shadow-soft">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          label={t('rooms.filter.search')}
          placeholder={t('rooms.filter.searchPlaceholder')}
          value={value.q}
          onChange={(event) => update({ q: event.target.value })}
        />
        <SelectField label={t('rooms.filter.type')} value={value.type} onChange={(event) => update({ type: event.target.value as RoomType | '' })}>
          <option value="">{t('common.all')}</option>
          {ROOM_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`roomType.${type}` as TranslationKey)}
            </option>
          ))}
        </SelectField>
        <TextField
          label={t('rooms.filter.capacity')}
          type="number"
          min={1}
          inputMode="numeric"
          value={value.minCapacity}
          onChange={(event) => update({ minCapacity: event.target.value })}
        />
        <TextField label={t('rooms.filter.building')} value={value.building} onChange={(event) => update({ building: event.target.value })} />
      </div>

      {equipment.length > 0 && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-medium text-navy-800">{t('rooms.filter.equipment')}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {equipment.map((item) => (
              <label key={item.id} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 accent-primary-600"
                  checked={value.equipment.includes(item.id)}
                  onChange={() => toggleEquipment(item.id)}
                />
                {item.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-5">
        <Button variant="ghost" size="sm" onClick={() => onChange(emptyRoomFilters)}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t('common.reset')}
        </Button>
      </div>
    </section>
  )
}
