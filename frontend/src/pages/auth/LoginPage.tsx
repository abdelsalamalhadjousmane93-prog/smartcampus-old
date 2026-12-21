import { zodResolver } from '@hookform/resolvers/zod'
import { LogIn } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { errorMessageKey, parseApiError } from '../../api/errors'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PasswordField } from '../../components/ui/PasswordField'
import { TextField } from '../../components/ui/TextField'
import { useAuth } from '../../context/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { EMAIL_PATTERN } from '../../lib/validation'

const schema = z.object({
  email: z.string().trim().min(1, 'validation.required').regex(EMAIL_PATTERN, 'validation.email'),
  password: z.string().min(1, 'validation.required'),
})

type LoginFormValues = z.infer<typeof schema>

interface LoginLocationState {
  registered?: boolean
  from?: { pathname?: string }
}

export default function LoginPage() {
  usePageTitle('meta.login')
  const { t } = useI18n()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LoginLocationState | null

  const [formError, setFormError] = useState<TranslationKey | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(schema) })

  const message = (key?: string) => (key ? t(key as TranslationKey) : undefined)

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await login(values.email, values.password)
      navigate(state?.from?.pathname ?? '/app', { replace: true })
    } catch (error) {
      setFormError(errorMessageKey(parseApiError(error).code))
    }
  })

  return (
    <AuthLayout
      title={t('login.title')}
      subtitle={t('login.subtitle')}
      footer={
        <>
          {t('login.noAccount')}{' '}
          <Link to="/register" className="font-semibold text-primary-700 hover:underline">
            {t('login.createAccount')}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {state?.registered && <Alert tone="success">{t('login.registered')}</Alert>}
        {formError && <Alert tone="error">{t(formError)}</Alert>}

        <TextField
          label={t('login.email')}
          type="email"
          autoComplete="email"
          placeholder={t('login.emailPlaceholder')}
          error={message(errors.email?.message)}
          {...register('email')}
        />
        <PasswordField
          label={t('login.password')}
          autoComplete="current-password"
          placeholder={t('login.passwordPlaceholder')}
          error={message(errors.password?.message)}
          {...register('password')}
        />

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          <LogIn className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? t('login.submitting') : t('login.submit')}
        </Button>
      </form>
    </AuthLayout>
  )
}
