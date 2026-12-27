import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { createRoom, fetchAdminEquipment, updateRoom } from '../../api/adminApi'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { SelectField } from '../../components/ui/SelectField'
import { TextAreaField } from '../../components/ui/TextAreaField'
import { TextField } from '../../components/ui/TextField'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import type { AdminRoom } from '../../types/admin'
import { ROOM_TYPES } from '../../types/booking'

interface RoomFormDialogProps {
  /** Room being edited, or null to create one. */
  room: AdminRoom | null
  open: boolean
  onClose: () => void
  onSaved: (room: AdminRoom, created: boolean) => void
}

export function RoomFormDialog({ room, open, onClose, onSaved }: RoomFormDialogProps) {
  const { t } = useI18n()
  return (
    <Modal open={open} title={room ? t('admin.rooms.edit') : t('admin.rooms.new')} onClose={onClose}>
      {/* Remounted on each opening so the form always starts from the right values. */}
      <RoomForm key={room?.id ?? 'new'} room={room} onClose={onClose} onSaved={onSaved} />
    </Modal>
  )
}

function RoomForm({ room, onClose, onSaved }: Omit<RoomFormDialogProps, 'open'>) {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const equipment = useQuery({ queryKey: ['admin', 'equipment'], queryFn: fetchAdminEquipment })
  const [selected, setSelected] = useState<number[]>(room?.equipment.map((e) => e.id) ?? [])
  const [error, setError] = useState<TranslationKey | null>(null)

  const schema = z.object({
    name: z.string().trim().min(1, t('validation.required')).max(100),
    building: z.string().trim().min(1, t('validation.required')).max(100),
    floor: z.coerce.number().int().min(-3).max(30),
    capacity: z.coerce.number().int().min(1, t('validation.capacity')).max(1000, t('validation.capacity')),
    type: z.enum(['STUDY_ROOM', 'LAB', 'CLASSROOM', 'AMPHITHEATER']),
    description: z.string().max(1000),
  })
  type FormValues = z.input<typeof schema>

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: room?.name ?? '',
      building: room?.building ?? '',
      floor: room?.floor ?? 0,
      capacity: room?.capacity ?? 30,
      type: room?.type ?? 'CLASSROOM',
      description: room?.description ?? '',
    },
  })

  const save = useMutation({
    mutationFn: (values: z.output<typeof schema>) => {
      const payload = { ...values, description: values.description.trim(), equipmentIds: selected }
      return room ? updateRoom(room.id, payload) : createRoom(payload)
    },
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['admin'] })
      await queryClient.invalidateQueries({ queryKey: ['rooms'] })
      onSaved(saved, room === null)
    },
    onError: (err) => setError(apiMessageKey(err)),
  })

  const toggle = (id: number) => setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))

  return (
    <form
      noValidate
      onSubmit={(event) => {
        setError(null)
        void handleSubmit((values) => save.mutate(schema.parse(values)))(event)
      }}
      className="space-y-4"
    >
      {error && <Alert tone="error">{t(error)}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t('admin.rooms.field.name')} error={errors.name?.message} {...register('name')} />
        <TextField label={t('admin.rooms.field.building')} error={errors.building?.message} {...register('building')} />
        <TextField label={t('admin.rooms.field.floor')} type="number" error={errors.floor?.message} {...register('floor')} />
        <TextField label={t('admin.rooms.field.capacity')} type="number" error={errors.capacity?.message} {...register('capacity')} />
      </div>
      <SelectField label={t('admin.rooms.field.type')} {...register('type')}>
        {ROOM_TYPES.map((type) => (
          <option key={type} value={type}>
            {t(`roomType.${type}` as TranslationKey)}
          </option>
        ))}
      </SelectField>
      <TextAreaField label={t('admin.rooms.field.description')} rows={3} error={errors.description?.message} {...register('description')} />

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-navy-900">{t('admin.rooms.field.equipment')}</legend>
        {equipment.data && equipment.data.length === 0 && <p className="text-sm text-slate-500">{t('admin.equipment.empty')}</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {(equipment.data ?? []).map((item) => (
            <label key={item.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-primary-50/50">
              <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} className="h-4 w-4 accent-primary-600" />
              {item.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onClose} disabled={save.isPending}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {t('common.save')}
        </Button>
      </div>
    </form>
  )
}
