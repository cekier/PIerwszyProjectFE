export function useValidationRules() {
  const { t } = useI18n()

  const required = (value) => {
    if (value === null || value === undefined) return t('validation.required')
    if (typeof value === 'string' && value.trim().length === 0) return t('validation.required')
    return true
  }

  const maxLength = (max) => (value) => {
    if (!value) return true
    return value.length <= max || t('validation.maxLength', { max })
  }

  const minLength = (min) => (value) => {
    if (!value) return true
    return value.length >= min || t('validation.minLength', { min })
  }

  const positiveNumber = (value) => {
    if (value === null || value === undefined || value === '') return t('validation.required')
    return Number(value) > 0 || t('validation.positiveNumber')
  }

  // Basic IPv4 validation: 4 octets 0-255
  const ipAddress = (value) => {
    if (!value) return t('validation.required')
    const parts = value.split('.')
    if (parts.length !== 4) return t('validation.invalidIp')
    const valid = parts.every((p) => {
      if (!/^\d{1,3}$/.test(p)) return false
      const n = Number(p)
      return n >= 0 && n <= 255
    })
    return valid || t('validation.invalidIp')
  }

  const validDate = (value) => {
    if (!value) return true
    const date = new Date(value)
    return !Number.isNaN(date.getTime()) || t('validation.invalidDate')
  }

  return {
    required,
    maxLength,
    minLength,
    positiveNumber,
    ipAddress,
    validDate
  }
}
