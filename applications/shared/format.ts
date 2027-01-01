const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const batchDateShortFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const batchDateLongFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

const dateTimeWithYearFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatRupiah(value: number): string {
  return rupiahFormatter.format(value)
}

export function formatBatchDate(date: Date | string): string {
  return batchDateShortFormatter.format(date instanceof Date ? date : new Date(date))
}

export function formatBatchDateLong(date: Date | string): string {
  return batchDateLongFormatter.format(date instanceof Date ? date : new Date(date))
}

export function formatDateTime(date: Date | string, includeYear = false): string {
  const parsed = date instanceof Date ? date : new Date(date)
  return includeYear ? dateTimeWithYearFormatter.format(parsed) : dateTimeFormatter.format(parsed)
}
