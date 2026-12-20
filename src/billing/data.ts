export const BILLS_CDN =
  'https://cdn.jsdelivr.net/gh/Reza-kh80/zod-ir@5cc0fa6d51cac21157c230742aa30ff59caf20bc/src/assets/logos/bills' as const;
export const BILL_TYPES = {
  1: { label: 'آب', slug: 'water', color: '#00a8ff', logo: 'water.svg' },
  2: { label: 'برق', slug: 'electricity', color: '#fbc531', logo: 'electricity.svg' },
  3: { label: 'گاز', slug: 'gas', color: '#e84118', logo: 'gas.svg' },
  4: { label: 'تلفن ثابت', slug: 'phone', color: '#273c75', logo: 'phone.svg' },
  5: { label: 'تلفن همراه', slug: 'mobile', color: '#8c7ae6', logo: 'phone.svg' },
  6: { label: 'عوارض شهرداری', slug: 'municipality', color: '#44bd32', logo: 'municipality.svg' },
  9: { label: 'جرایم رانندگی', slug: 'traffic', color: '#c23616', logo: 'traffic.svg' },
} as const;
