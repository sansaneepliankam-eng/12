import heroBooksImg from '../assets/images/hero_mksw_commarts_clean_1797231252062.jpg';

export type BookCategory =
  | 'ทั้งหมด'
  | 'วาทวิทยาและการสื่อสารการแสดง'
  | 'ความรอบรู้เรื่องสื่อและสื่อดิจิทัล'
  | 'อุตสาหกรรมสื่อสร้างสรรค์';

export type BookFormat = 'print' | 'ebook';

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  englishTitle: string;
  author: string;
  department: string;
  publisher: string;
  category: Exclude<BookCategory, 'ทั้งหมด'>;
  year: number;
  edition: string;
  pagesLabel: string;
  isbn: string;
  binding: string;
  printPrice: number;
  priceNote?: string;
  ebookPrice?: number;
  stockStatus: string;
  featuredLabel?: string;
  coverImage: string;
  chulabookSearchUrl: string;
  synopsis: string;
  tableOfContents: string[];
  audience: string;
}

export interface BookBundle {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  bookIds: string[];
  bundlePrice: number;
  originalPrice: number;
}

export interface CartItem {
  bookId: string;
  format: BookFormat;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  deliveryMethod: 'shipping' | 'pickup';
  address: string;
  paymentMethod: 'promptpay' | 'cod';
  promoCode: string | null;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: {
    title: string;
    format: BookFormat;
    quantity: number;
    unitPrice: number;
  }[];
}

export const HERO_IMAGE = heroBooksImg;

export const BOOK_CATEGORIES: BookCategory[] = [
  'ทั้งหมด',
  'วาทวิทยาและการสื่อสารการแสดง',
  'ความรอบรู้เรื่องสื่อและสื่อดิจิทัล',
  'อุตสาหกรรมสื่อสร้างสรรค์',
];

export const BOOKS: Book[] = [
  {
    id: 'public-speaking-sukanya',
    title: 'การพูดในที่สาธารณะ: เนื้อ ตัว หัวใจ',
    subtitle: 'Public Speaking',
    englishTitle: 'Public Speaking: Content, Body, Heart',
    author: 'รศ.ดร. สุกัญญา สมไพบูลย์',
    department: 'ภาควิชาวาทวิทยาและสื่อสารการแสดง คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย',
    publisher: 'โครงการตำราและเอกสารวิชาการ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย',
    category: 'วาทวิทยาและการสื่อสารการแสดง',
    year: 2565,
    edition: 'พิมพ์ครั้งที่ 1',
    pagesLabel: '221–224 หน้า',
    isbn: '978-616-407-719-5',
    binding: 'ฉบับพิมพ์ (ปกอ่อน)',
    printPrice: 250,
    priceNote: 'ราคาอ้างอิงประมาณการจากหน้าร้านออนไลน์ · โปรดตรวจสอบราคาล่าสุดที่ศูนย์หนังสือจุฬาฯ',
    stockStatus: 'จำหน่ายผ่านศูนย์หนังสือจุฬาฯ / คณะฯ',
    featuredLabel: 'โครงการตำราฯ',
    coverImage: '/assets/aistudio/capture-20220531-154907_37407af3.png',
    chulabookSearchUrl: 'https://www.chulabook.com/search?q=9786164077195',
    synopsis:
      'ตำราและคู่มือพัฒนาทักษะการพูดในที่สาธารณะ โดยเชื่อมโยง 3 องค์ประกอบสำคัญ ได้แก่ “เนื้อ” (สาระและโครงสร้างเนื้อหา), “ตัว” (บุคลิกภาพ ภาษากาย และน้ำเสียงในการนำเสนอ) และ “หัวใจ” (จิตวิทยา ความจริงใจ และการเชื่อมโยงกับผู้ฟัง) เพื่อให้สื่อสารได้อย่างมั่นใจและทรงพลัง',
    tableOfContents: [
      'ส่วนที่ 1 เนื้อ (Content) — การเตรียมข้อมูล การจัดโครงสร้าง และการเรียบเรียงสุนทรพจน์ให้ตรงประเด็น',
      'ส่วนที่ 2 ตัว (Body / Delivery) — การใช้ภาษากาย น้ำเสียง การยืน การเคลื่อนไหว และการจัดการความประหม่า',
      'ส่วนที่ 3 หัวใจ (Heart / Mindset) — จิตวิทยาผู้พูดและผู้ฟัง ความจริงใจ และการสร้างความเชื่อมโยงบนเวที',
    ],
    audience: 'นิสิตนักศึกษา ผู้สอน บุคลากร และผู้ที่ต้องการพัฒนาทักษะการพูดในที่สาธารณะ',
  },
  {
    id: 'media-literacy-phanom',
    title: 'กระบวนทัศน์ความรอบรู้เรื่องสื่อ พัฒนาการ และปฏิบัติการจากสื่อดั้งเดิมสู่สื่อดิจิทัล',
    subtitle: 'Paradigm, Growth and Practice on Media Literacy: From Traditional to Digital Media',
    englishTitle: 'Paradigm, Growth and Practice on Media Literacy; From Traditional to Digital Media',
    author: 'ศ.ดร. พนม คลี่ฉายา',
    department: 'ภาควิชาการประชาสัมพันธ์ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย',
    publisher: 'โครงการตำราและเอกสารวิชาการ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย',
    category: 'ความรอบรู้เรื่องสื่อและสื่อดิจิทัล',
    year: 2565,
    edition: 'พิมพ์ครั้งที่ 1',
    pagesLabel: 'ตรวจสอบจากเล่มจริง',
    isbn: '978-616-407-708-9',
    binding: 'ฉบับพิมพ์ (ปกอ่อน)',
    printPrice: 280,
    priceNote: 'ไม่พบราคาปกบน Chulabook สาธารณะ · ใช้ราคาตั้งต้นโดยประมาณ โปรดยืนยันกับทางโครงการฯ',
    stockStatus: 'จำหน่ายผ่านโครงการตำรา คณะนิเทศศาสตร์ จุฬาฯ',
    featuredLabel: 'โครงการตำราฯ',
    coverImage: '/assets/aistudio/capture-20220429-162155_ea54bd77.png',
    chulabookSearchUrl: 'https://www.chulabook.com/search?q=9786164077089',
    synopsis:
      'ตำราวิชาการด้านความรอบรู้เรื่องสื่อ (Media Literacy) ที่นำเสนอกรอบแนวคิด กระบวนทัศน์ พัฒนาการจากสื่อมวลชนดั้งเดิมสู่ยุคสื่อดิจิทัล และแนวปฏิบัติการในการวิเคราะห์ ประเมิน และรู้เท่าทันข้อมูลข่าวสารบนแพลตฟอร์มออนไลน์ร่วมสมัย',
    tableOfContents: [
      'กระบวนทัศน์ (Paradigm) — กรอบแนวคิดและทฤษฎีพื้นฐานของการศึกษาความรอบรู้เรื่องสื่อ',
      'พัฒนาการ (Growth) — วิวัฒนาการจากสื่อสิ่งพิมพ์ วิทยุ โทรทัศน์ สู่ความรอบรู้ด้านสื่อดิจิทัล',
      'ปฏิบัติการ (Practice) — แนวทางการวิเคราะห์ การประยุกต์ใช้ และการสร้างพลเมืองดิจิทัลที่มีวิจารณญาณ',
    ],
    audience: 'นิสิตระดับอุดมศึกษา นักวิชาการ ครูอาจารย์ และผู้สนใจด้านการรู้เท่าทันสื่อดิจิทัล',
  },
  {
    id: 'creative-industries-thitinan',
    title: 'สื่อสรรค์สร้าง อุตสาหกรรมสร้างสรรค์: แนวคิดและการบริหารจัดการ',
    subtitle: 'Media and Creative Industries: Concept and Management',
    englishTitle: 'Media and Creative Industries: Concept and Management',
    author: 'รศ.ดร. ฐิตินัน บุญภาพ คอมมอน',
    department: 'ภาควิชาการสื่อสารมวลชน คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย',
    publisher: 'โครงการตำรา คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย',
    category: 'อุตสาหกรรมสื่อสร้างสรรค์',
    year: 2567,
    edition: 'พิมพ์ครั้งที่ 1',
    pagesLabel: 'ตรวจสอบจากเล่มจริง',
    isbn: '978-616-407-905-2',
    binding: 'ฉบับพิมพ์ (ปกอ่อน)',
    printPrice: 320,
    priceNote: 'ไม่พบราคาปกบน Chulabook สาธารณะ · ใช้ราคาตั้งต้นโดยประมาณ โปรดยืนยันกับทางศูนย์หนังสือจุฬาฯ',
    stockStatus: 'จำหน่ายผ่านโครงการตำรา คณะนิเทศศาสตร์ จุฬาฯ',
    featuredLabel: 'พิมพ์ใหม่ 2567',
    coverImage: '/assets/aistudio/capture-20240125-154329_b36de086.png',
    chulabookSearchUrl: 'https://www.chulabook.com/search?q=9786164079052',
    synopsis:
      'ตำราวิชาการด้านสื่อและอุตสาหกรรมสร้างสรรค์ที่เชื่อมโยงแนวคิด ทฤษฎี ภูมิทัศน์สื่อร่วมสมัย และหลักการบริหารจัดการธุรกิจสื่อเข้ากับบริบทของเศรษฐกิจสร้างสรรค์ (Creative Economy) เพื่อเป็นกรอบทำความเข้าใจการผลิต การจัดการ และการขับเคลื่อนคุณค่าในอุตสาหกรรมสื่อยุคใหม่',
    tableOfContents: [
      'แนวคิดและบริบทของอุตสาหกรรมสร้างสรรค์ — ความหมาย ขอบเขต และภูมิทัศน์ของสื่อในยุคเศรษฐกิจสร้างสรรค์',
      'กระบวนการสร้างสรรค์สื่อ — การพัฒนาเนื้อหา นวัตกรรมสื่อ และบทบาทของผู้สร้างสรรค์คอนเทนต์ร่วมสมัย',
      'การบริหารจัดการสื่อและธุรกิจสร้างสรรค์ — กลยุทธ์การจัดการองค์กร การวางตำแหน่ง และความยั่งยืนในอุตสาหกรรม',
    ],
    audience: 'นิสิตสาขาสื่อสารมวลชนและนิเทศศาสตร์ ผู้บริหารสื่อ ครีเอเตอร์ และผู้สนใจอุตสาหกรรมสร้างสรรค์',
  },
  {
    id: 'actor-training-21st-kritsana',
    title: 'การฝึกนักแสดงสำหรับศตวรรษที่ 21 แนวทางไซโคฟิสิคัล',
    subtitle: 'Actor Training for the 21st Century: A Psychophysical Approach',
    englishTitle: 'Actor Training for the 21st Century: A Psychophysical Approach',
    author: 'ผศ.ดร. กฤษณะ พันธุ์เพ็ง',
    department: 'อดีตอาจารย์ประจำภาควิชาวาทวิทยาและสื่อสารการแสดง คณะนิเทศศาสตร์ จุฬาฯ',
    publisher: 'โครงการตำราและเอกสารทางวิชาการ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย',
    category: 'วาทวิทยาและการสื่อสารการแสดง',
    year: 2567,
    edition: 'พิมพ์ครั้งที่ 1',
    pagesLabel: '168 หน้า',
    isbn: '978-616-407-907-6',
    binding: 'ฉบับพิมพ์ (ปกอ่อน)',
    printPrice: 345,
    priceNote: 'ราคาอ้างอิงประมาณการจากหน้าร้านออนไลน์ · โปรดตรวจสอบราคาล่าสุดที่ศูนย์หนังสือจุฬาฯ',
    stockStatus: 'จำหน่ายผ่านโครงการตำราฯ / ศูนย์หนังสือจุฬาฯ',
    featuredLabel: 'พิมพ์ใหม่ 2567',
    coverImage: '/assets/aistudio/capture-20240130-162417_10511b0f.png',
    chulabookSearchUrl: 'https://www.chulabook.com/search?q=9786164079076',
    synopsis:
      'ตำราศิลปะการแสดงร่วมสมัยที่นำเสนอแนวทางการฝึกนักแสดงสำหรับศตวรรษที่ 21 ด้วยมุมมองไซโคฟิสิคัล (Psychophysical Approach) ซึ่งบูรณาการจิตใจและร่างกายเข้าด้วยกัน เพื่อเตรียมความพร้อมนักแสดงสู่ทั้งเวทีละครและการถ่ายทำในสภาพแวดล้อมสื่อดิจิทัลยุคใหม่',
    tableOfContents: [
      'พื้นฐานแนวทางไซโคฟิสิคัล — ความเชื่อมโยงระหว่างจิตใจ อารมณ์ และร่างกายในการฝึกนักแสดงร่วมสมัย',
      'กระบวนการและแบบฝึกหัดสำหรับนักแสดง — การรับรู้ การเคลื่อนไหว สมาธิ และการตอบสนองอย่างเป็นธรรมชาติ',
      'การแสดงในบริบทศตวรรษที่ 21 — การปรับใช้ทักษะกับสื่อเวที กล้อง และเทคโนโลยีการถ่ายทำยุคใหม่',
    ],
    audience: 'นิสิตสาขาการแสดงและสื่อสารการแสดง นักแสดง ผู้กำกับ และผู้สอนด้านศิลปะการละคร',
  },
];

export const BUNDLES: BookBundle[] = [
  {
    id: 'bundle-commarts-set-1',
    title: 'ชุดคู่ตำราพื้นฐานการสื่อสาร (2 เล่ม)',
    subtitle: 'การพูดในที่สาธารณะ: เนื้อ ตัว หัวใจ + กระบวนทัศน์ความรอบรู้เรื่องสื่อฯ',
    description:
      'รวบรวมทั้งทักษะการสื่อสารในที่สาธารณะและการรู้เท่าทันสื่อดิจิทัลจาก 2 คณาจารย์คณะนิเทศศาสตร์ จุฬาฯ สั่งซื้อพร้อมกันรับส่วนลดชุดหนังสือทันที (ราคาประเมินรวม)',
    bookIds: ['public-speaking-sukanya', 'media-literacy-phanom'],
    bundlePrice: 480,
    originalPrice: 530,
  },
  {
    id: 'bundle-commarts-set-2567',
    title: 'ชุดตำราพิมพ์ใหม่ พ.ศ. 2567 (2 เล่ม)',
    subtitle: 'สื่อสรรค์สร้าง อุตสาหกรรมสร้างสรรค์ + การฝึกนักแสดงสำหรับศตวรรษที่ 21',
    description:
      'จับคู่ตำราพิมพ์ครั้งที่ 1 ปี พ.ศ. 2567 ทั้งด้านการบริหารจัดการอุตสาหกรรมสื่อสร้างสรรค์และศิลปะการฝึกนักแสดงร่วมสมัย ประหยัดเพิ่มทันทีเมื่อสั่งซื้อเป็นชุด',
    bookIds: ['creative-industries-thitinan', 'actor-training-21st-kritsana'],
    bundlePrice: 600,
    originalPrice: 665,
  },
];

export const PROMO_CODES: Record<string, { label: string; rate: number }> = {
  COMMARTS10: { label: 'ส่วนลด 10% โครงการจัดพิมพ์ตำราฯ', rate: 0.1 },
  CHULA15: { label: 'ส่วนลดนิสิตและบุคลากร 15%', rate: 0.15 },
};

export const FREE_SHIPPING_THRESHOLD = 1000;
export const FLAT_SHIPPING_FEE = 50;

export function formatBaht(amount: number): string {
  return `฿${Math.round(amount).toLocaleString('th-TH')}`;
}
