/**
 * Mapping of Iranian 3-digit motorcycle plate city codes (ranges) to province and city (Persian).
 *
 * Compiled from publicly published Iranian traffic police (راهور) motorcycle plate code tables
 * (reviewed 2026-12). Ranges may be expanded as new series are issued.
 */
export interface MotorcycleCityCodeRange {
  min: number;
  max: number;
  province: string;
  city: string;
}

export const MOTORCYCLE_CITY_CODES: readonly MotorcycleCityCodeRange[] = [
  { min: 111, max: 549, province: 'تهران', city: 'تهران' },
  { min: 551, max: 559, province: 'البرز', city: 'کرج' },
  { min: 561, max: 565, province: 'قم', city: 'قم' },
  { min: 571, max: 575, province: 'مرکزی', city: 'اراک' },
  { min: 576, max: 579, province: 'مرکزی', city: 'ساوه و سایر شهرستان‌ها' },
  { min: 581, max: 585, province: 'زنجان', city: 'زنجان' },
  { min: 586, max: 589, province: 'قزوین', city: 'قزوین' },
  { min: 591, max: 595, province: 'سمنان', city: 'سمنان' },
  { min: 596, max: 599, province: 'گلستان', city: 'گرگان' },
  { min: 611, max: 629, province: 'اصفهان', city: 'اصفهان' },
  { min: 631, max: 635, province: 'چهارمحال و بختیاری', city: 'شهرکرد' },
  { min: 636, max: 639, province: 'کهگیلویه و بویراحمد', city: 'یاسوج' },
  { min: 641, max: 659, province: 'آذربایجان شرقی', city: 'تبریز' },
  { min: 661, max: 669, province: 'آذربایجان غربی', city: 'ارومیه' },
  { min: 671, max: 675, province: 'اردبیل', city: 'اردبیل' },
  { min: 676, max: 679, province: 'کردستان', city: 'سنندج' },
  { min: 681, max: 685, province: 'همدان', city: 'همدان' },
  { min: 686, max: 689, province: 'لرستان', city: 'خرم‌آباد' },
  { min: 691, max: 695, province: 'ایلام', city: 'ایلام' },
  { min: 696, max: 699, province: 'بوشهر', city: 'بوشهر' },
  { min: 711, max: 739, province: 'خراسان رضوی', city: 'مشهد' },
  { min: 741, max: 759, province: 'فارس', city: 'شیراز' },
  { min: 761, max: 779, province: 'خوزستان', city: 'اهواز' },
  { min: 781, max: 789, province: 'گیلان', city: 'رشت' },
  { min: 791, max: 799, province: 'مازندران', city: 'ساری' },
  { min: 811, max: 819, province: 'کرمان', city: 'کرمان' },
  { min: 821, max: 825, province: 'یزد', city: 'یزد' },
  { min: 831, max: 839, province: 'کرمانشاه', city: 'کرمانشاه' },
  { min: 841, max: 849, province: 'هرمزگان', city: 'بندرعباس' },
  { min: 851, max: 859, province: 'سیستان و بلوچستان', city: 'زاهدان' },
  { min: 861, max: 865, province: 'خراسان شمالی', city: 'بجنورد' },
  { min: 866, max: 869, province: 'خراسان جنوبی', city: 'بیرجند' },
];
