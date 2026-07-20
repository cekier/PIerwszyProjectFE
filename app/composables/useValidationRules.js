export function useValidationRules() {
  const { t } = useI18n()

  const required = (value) => {
    if (value === null || value === undefined) {
      return t('validation.required')
    }

    if (typeof value === 'string' && value.trim().length === 0) {
      return t('validation.required')
    }

    return true
  }


  const maxLength = (max) => (value) => {
    if (!value) return true

    if (typeof value === 'string') {
      return value.trim().length <= max ||
        t('validation.maxLength', { max })
    }

    return true
  }


  const minLength = (min) => (value) => {
    if (!value) return true

    if (typeof value === 'string') {
      return value.trim().length >= min ||
        t('validation.minLength', { min })
    }

    return true
  }


  const positiveNumber = (value) => {
    if (value === null || value === undefined || value === '') {
      return t('validation.required')
    }

    const number = Number(value)

    return number > 0 ||
      t('validation.positiveNumber')
  }


  const ipAddress = (value) => {

    if (!value || value.trim().length === 0) {
      return t('validation.required')
    }

    const ip = value.trim()

    const parts = ip.split('.')

    if (parts.length !== 4) {
      return t('validation.invalidIp')
    }

    const valid = parts.every((part) => {

      if (!/^\d{1,3}$/.test(part)) {
        return false
      }

      const number = Number(part)

      return number >= 0 && number <= 255
    })


    return valid || t('validation.invalidIp')
  }


  const validDate = (value) => {

    if (!value) {
      return true
    }

    const date = new Date(value)

    return !Number.isNaN(date.getTime()) ||
      t('validation.invalidDate')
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