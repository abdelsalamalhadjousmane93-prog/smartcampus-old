import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Circle, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import * as authApi from '../../api/authApi'
import { errorMessageKey, parseApiError } from '../../api/errors'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PasswordField } from '../../components/ui/PasswordField'
import { TextField } from '../../components/ui/TextField'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { TranslationKey } from '../../i18n/en'
import { useI18n } from '../../i18n/useI18n'
import { cn } from '../../lib/cn'
import { EMAIL_PATTERN } from '../../lib/validation'

const schema = z
  .object({
    firstName: z.string().trim().min(1, 'validation.required').max(100, 'validation.tooLong'),
    lastName: z.string().trim().min(1, 'validation.required').max(100, 'validation.tooLong'),
    email: z.string().trim().min(1, 'validation.required').regex(EMAIL_PATTERN, 'validation.email').max(255, 'validation.tooLong'),
    password: z
      .string()
      .min(8, 'validation.passwordLength')
      .max(72, 'validation.passwordMax')
      .regex(/[A-Za-z]/, 'validation.passwordLetter')
      .regex(/\d/, 'validation.passwordDigit'),
    confirmPassword: z.string().min(1, 'validation.required'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordMatch',
  })

type RegisterFormValues = z.infer<typeof schema>

export default function RegisterPage() {
  usePageTitle('meta.register')
  const { t } = useI18n()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<TranslationKey | null>(null)

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(schema) })

  const password = useWatch({ control, name: 'password', defaultValue: '' })
  const rules: Array<{ key: TranslationKey; met: boolean }> = [
    { key: 'register.rule.length', met: password.length >= 8 },
    { key: 'register.rule.letter', met: /[A-Za-z]/.test(password) },
    { key: 'register.rule.digit', met: /\d/.test(password) },
  ]

  const message = (key?: string) => (key ? t(key as TranslationKey) : undefined)

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await authApi.register({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
      })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (error) {
      const { code } = parseApiError(error)
      if (code === 'EMAIL_ALREADY_REGISTERED' || code === 'EMAIL_DOMAIN_NOT_ALLOWED') {
        setError('email', { message: errorMessageKey(code) })
      } else {
        setFormError(errorMessageKey(code))
      }
    }
  })

  return (
    <AuthLayout
      title={t('register.title')}
      subtitle={t('register.subtitle')}
      footer={
        <>
          {t('register.haveAccount')}{' '}
          <Link to="/login" className="font-semibold text-primary-700 hover:underline">
            {t('register.signIn')}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <Alert tone="error">{t(formError)}</Alert>}

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label={t('register.firstName')}
            autoComplete="given-name"
            error={message(errors.firstName?.message)}
            {...register('firstName')}
          />
          <TextField
            label={t('register.lastName')}
            autoComplete="family-name"
            error={message(errors.lastName?.message)}
            {...register('lastName')}
          />
        </div>

        <TextField
          label={t('register.email')}
          type="email"
          autoComplete="email"
          placeholder={t('login.emailPlaceholder')}
          hint={t('register.emailHint')}
          error={message(errors.email?.message)}
          {...register('email')}
        />

        <div>
          <PasswordField
            label={t('register.password')}
            autoComplete="new-password"
            error={message(errors.password?.message)}
            {...register('password')}
          />
          <p className="mt-3 text-xs font-medium text-slate-600">{t('register.rules.title')}</p>
          <ul className="mt-1.5 space-y-1">
            {rules.map((rule) => (
              <li key={rule.key} className={cn('flex items-center gap-2 text-xs', rule.met ? 'text-primary-700' : 'text-slate-500')}>
                {rule.met ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5" aria-hidden="true" />}
                {t(rule.key)}
              </li>
            ))}
          </ul>
        </div>

        <PasswordField
          label={t('register.confirm')}
          autoComplete="new-password"
          error={message(errors.confirmPassword?.message)}
          {...register('confirmPassword')}
        />

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? t('register.submitting') : t('register.submit')}
        </Button>
      </form>
    </AuthLayout>
  )
}
