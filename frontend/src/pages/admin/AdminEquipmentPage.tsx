import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { createEquipment, deleteEquipment, fetchAdminEquipment, renameEquipment } from '../../api/adminApi'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StateMessages'
import { TextField } from '../../components/ui/TextField'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useI18n } from '../../i18n/useI18n'
import { apiMessageKey } from '../../lib/apiMessage'
import type { AdminEquipment } from '../../types/admin'

export default function AdminEquipmentPage() {
  usePageTitle('meta.admin.equipment')
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const list = useQuery({ queryKey: ['admin', 'equipment'], queryFn: fetchAdminEquipment })
  const [newName, setNewName] = useState('')
  const [renaming, setRenaming] = useState<AdminEquipment | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [toDelete, setToDelete] = useState<AdminEquipment | null>(null)
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'equipment'] })
    await queryClient.invalidateQueries({ queryKey: ['equipment'] })
  }
  const fail = (error: unknown) => setNotice({ tone: 'error', text: t(apiMessageKey(error)) })

  const create = useMutation({
    mutationFn: (name: string) => createEquipment(name),
    onSuccess: async () => {
      setNewName('')
      setNotice({ tone: 'success', text: t('admin.equipment.created') })
      await refresh()
    },
    onError: fail,
  })
  const rename = useMutation({
    mutationFn: (item: { id: number; name: string }) => renameEquipment(item.id, item.name),
    onSuccess: async () => {
      setRenaming(null)
      setNotice({ tone: 'success', text: t('admin.equipment.renamed') })
      await refresh()
    },
    onError: (error) => {
      setRenaming(null)
      fail(error)
    },
  })
  const remove = useMutation({
    mutationFn: (id: number) => deleteEquipment(id),
    onSuccess: async () => {
      setNotice({ tone: 'success', text: t('admin.equipment.deleted') })
      await refresh()
    },
    onError: fail,
    onSettled: () => setToDelete(null),
  })

  const submitNew = (event: FormEvent) => {
    event.preventDefault()
    if (newName.trim()) {
      create.mutate(newName.trim())
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={t('admin.equipment.title')} subtitle={t('admin.equipment.subtitle')} />

      <form onSubmit={submitNew} className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl bg-white p-6 shadow-soft">
        <div className="min-w-[14rem] flex-1">
          <TextField label={t('admin.equipment.field.name')} value={newName} maxLength={100} onChange={(event) => setNewName(event.target.value)} />
        </div>
        <Button type="submit" disabled={create.isPending || !newName.trim()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.equipment.add')}
        </Button>
      </form>

      {notice && (
        <div className="mb-6">
          <Alert tone={notice.tone}>{notice.text}</Alert>
        </div>
      )}

      {list.isPending && <LoadingState />}
      {list.isError && <ErrorState message={t(apiMessageKey(list.error))} onRetry={() => void list.refetch()} />}
      {list.data &&
        (list.data.length === 0 ? (
          <EmptyState message={t('admin.equipment.empty')} />
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-soft">
            {list.data.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-semibold text-navy-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.roomCount} {t('admin.equipment.rooms')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`${t('common.edit')} ${item.name}`}
                    onClick={() => {
                      setRenaming(item)
                      setRenameValue(item.name)
                    }}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    {t('common.edit')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`${t('common.delete')} ${item.name}`}
                    disabled={item.roomCount > 0}
                    title={item.roomCount > 0 ? t('admin.equipment.inUse') : undefined}
                    onClick={() => setToDelete(item)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {t('common.delete')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ))}

      <Modal open={renaming !== null} title={t('admin.equipment.rename')} onClose={() => setRenaming(null)} className="max-w-md">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (renaming && renameValue.trim()) {
              rename.mutate({ id: renaming.id, name: renameValue.trim() })
            }
          }}
          className="space-y-4"
        >
          <TextField label={t('admin.equipment.field.name')} value={renameValue} maxLength={100} onChange={(event) => setRenameValue(event.target.value)} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setRenaming(null)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={rename.isPending || !renameValue.trim()}>
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title={t('admin.equipment.delete.title')}
        description={t('admin.equipment.delete.text')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        busy={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
