import type { Product, ProductCategory } from './storeLogic';
import { resolveAssetPath } from './assetPath';
import { ACADEMY_ASSETS } from '../data/storeInfo';

export interface ProductGallerySlide {
  id: string;
  image: string;
  visualType: Product['visualType'];
  caption: string;
}

const CATEGORY_GALLERY_EXTRAS: Record<
  ProductCategory,
  { visualType: Product['visualType']; image: string; caption: string }[]
> = {
  nazokdozi: [
    {
      visualType: 'svg-pattern',
      image: ACADEMY_ASSETS.logo,
      caption: 'رسم الگوی پایه و کنترل تناسبات اندامی',
    },
    {
      visualType: 'svg-workshop',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'تکنیک تمیزدوزی درزها و اتوکشی استاندارد',
    },
    {
      visualType: 'image',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'آکادمی تخصصی طراحی دوخت وفا زاهدی · اهواز',
    },
  ],
  manto: [
    {
      visualType: 'svg-pattern',
      image: ACADEMY_ASSETS.logo,
      caption: 'اصول طراحی یقه انگلیسی، آرشال و آستین کتی',
    },
    {
      visualType: 'svg-workshop',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'لایی‌کوبی اصولی و آسترکشی بدون کشیدگی',
    },
    {
      visualType: 'image',
      image: ACADEMY_ASSETS.logo,
      caption: 'برگزاری دوره‌ها به صورت حضوری و آنلاین با پشتیبانی',
    },
  ],
  'shab-aroos': [
    {
      visualType: 'svg-beadwork',
      image: ACADEMY_ASSETS.logo,
      caption: 'فنردوزی، کاپ‌گذاری و کار با تور و دانتل',
    },
    {
      visualType: 'svg-pattern',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'لقی‌گیری دکلته و طراحی بالاتنه کرسه عروس',
    },
    {
      visualType: 'image',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'اوت‌کوتور و استاندارد مزون‌های لوکس · Unique & Beautiful',
    },
  ],
  olgoosazi: [
    {
      visualType: 'svg-nazokdozi',
      image: ACADEMY_ASSETS.logo,
      caption: 'تست تن‌خور الگو بدون نیاز به پرو مکرر',
    },
    {
      visualType: 'svg-workshop',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'گریدینگ سایزبندی و برش اقتصادی پارچه',
    },
    {
      visualType: 'image',
      image: ACADEMY_ASSETS.logo,
      caption: 'تدریس مستقیم استاد وفا زاهدی با جزوه کامل',
    },
  ],
  javaherdozi: [
    {
      visualType: 'svg-evening',
      image: ACADEMY_ASSETS.logo,
      caption: 'طراحی پنل‌دوزی روی لباس شب، مانتو و یقه',
    },
    {
      visualType: 'svg-workshop',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'دوخت دقیق منجوق، ملیله و کریستال با استحکام بالا',
    },
    {
      visualType: 'image',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'هنر ظریف جواهردوزی · آکادمی وفا زاهدی',
    },
  ],
  koodak: [
    {
      visualType: 'svg-pattern',
      image: ACADEMY_ASSETS.logo,
      caption: 'جدول سایز دقیق نوزاد، کودک و نوجوان',
    },
    {
      visualType: 'svg-workshop',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'آسترکشی تمام‌نخی و دوخت درز مخفی ضدحساسیت',
    },
    {
      visualType: 'image',
      image: ACADEMY_ASSETS.logo,
      caption: 'آموزش کاربردی مناسب اشتغال خانگی و مزونی',
    },
  ],
  workshop: [
    {
      visualType: 'svg-pattern',
      image: ACADEMY_ASSETS.logo,
      caption: 'تحلیل جزئیات الگو و قلق‌های دوخت تمیز',
    },
    {
      visualType: 'svg-manto',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'کاربرد مستقیم در دوخت سفارشات مزونی',
    },
    {
      visualType: 'image',
      image: ACADEMY_ASSETS.editorialBrand,
      caption: 'گواهینامه رسمی آکادمی وفا زاهدی',
    },
  ],
};

export function buildProductGallery(product: Product): ProductGallerySlide[] {
  const slides: ProductGallerySlide[] = [
    {
      id: `${product.id}-main`,
      image: resolveAssetPath(product.image),
      visualType: product.visualType,
      caption: `${product.name} — معرفی سرفصل اصلی`,
    },
  ];

  const extras = CATEGORY_GALLERY_EXTRAS[product.category] ?? [];
  for (let i = 0; i < extras.length && slides.length < 4; i += 1) {
    const candidateImg = resolveAssetPath(extras[i].image);
    slides.push({
      id: `${product.id}-extra-${i + 1}`,
      image: candidateImg,
      visualType: extras[i].visualType,
      caption: extras[i].caption,
    });
  }

  return slides;
}
