/**
 * Format angka ke mata uang Rupiah Indonesia (IDR)
 */
export function formatRupiah(number: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
}

/**
 * Format tanggal ke standar tampilan Indonesia (misal: 14 Mei 2026)
 */
export function formatTanggal(isoString: string, includeTime = false): string {
  try {
    const date = new Date(isoString);
    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...(includeTime && { hour: '2-digit', minute: '2-digit' }),
    };
    return new Intl.DateTimeFormat('id-ID', options).format(date);
  } catch {
    return isoString;
  }
}
