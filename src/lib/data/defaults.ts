import type { SiteSettings } from "./repository";
import type { MediaItem } from "@/lib/types";

// Starting content used by demo mode and by the starter-content migration. Everything here is editable in
// the admin area.
// Starting privacy policy. It describes how this application actually handles data, but it is a
// template: the owner must review it (ideally with a lawyer) and adapt it in the admin area. The
// data controller, the list of service providers and the cookie list are rendered separately from
// the configuration, so they stay accurate.
const PRIVACY_POLICY_EN = `## What data we collect
When you make a booking or a booking request we collect your name, email address, phone number, the dates and number of guests, any message you send us, and the language you used. If you pay online, the payment is handled by Stripe: we receive confirmation of the payment and a payment reference, but never your card details.

## Why we use it and on what legal basis
- To process and manage your booking, communicate with you about your stay and take payment. This is necessary to perform the contract with you (Art. 6(1)(b) GDPR).
- To keep accounting and tax records. This is required by law (Art. 6(1)(c) GDPR).
- To protect the booking form against spam and abuse and to keep the website secure. This is our legitimate interest (Art. 6(1)(f) GDPR).

We do not use your data for marketing, profiling or automated decision-making, and we do not sell it.

## How long we keep it
We keep booking data for as long as needed to fulfil the booking and to meet our accounting and tax obligations, and then delete or anonymise it. Copies of the emails we send about a booking are kept for 100 days and then deleted. Our payment and email providers (Stripe, Resend) keep their own records under their own retention rules, and Stripe keeps payment records for as long as financial law requires.

## Who receives your data
We share data only with the service providers listed below, which help us run this website and process bookings, and only as far as necessary. They act on our instructions. If you booked through another platform such as Airbnb or Booking.com, that platform's own privacy policy applies to the data you gave it. We exchange only occupied dates with those platforms, never your personal data.

## Transfers outside the EU
Some of our service providers are based in, or use sub-processors in, countries outside the European Economic Area (for example the United States). Where this happens, the transfer is protected by the safeguards the provider offers, such as the European Commission's Standard Contractual Clauses or the EU–US Data Privacy Framework.

## Your rights
You have the right to access your data, to have it corrected or deleted, to restrict or object to its processing, and to receive it in a portable format. To exercise these rights, write to us at the email address above. We will reply within one month.

You also have the right to lodge a complaint with the Bulgarian Commission for Personal Data Protection (www.cpdp.bg) or with the supervisory authority in your country.`;

const PRIVACY_POLICY_BG = `## Какви данни събираме
Когато направите резервация или запитване, събираме вашето име, имейл адрес, телефонен номер, датите и броя на гостите, съобщението, което ни изпращате, и езика, на който сте използвали сайта. Ако плащате онлайн, плащането се обработва от Stripe: ние получаваме потвърждение за плащането и неговия номер, но никога данните на вашата карта.

## За какво ги използваме и на какво основание
- За обработване и управление на резервацията, комуникация с вас относно престоя и приемане на плащане. Това е необходимо за изпълнението на договора с вас (чл. 6, пар. 1, буква „б“ от ОРЗД).
- За счетоводна и данъчна отчетност. Това е законово задължение (чл. 6, пар. 1, буква „в“ от ОРЗД).
- За защита на формата за резервация от спам и злоупотреби и за сигурността на сайта. Това е наш легитимен интерес (чл. 6, пар. 1, буква „е“ от ОРЗД).

Не използваме данните ви за маркетинг, профилиране или автоматизирано вземане на решения и не ги продаваме.

## Колко дълго ги съхраняваме
Съхраняваме данните за резервацията, докато е необходимо за изпълнението ѝ и за спазване на счетоводните и данъчните ни задължения, след което ги изтриваме или анонимизираме. Копията на изпратените във връзка с резервацията имейли се съхраняват 100 дни, след което се изтриват. Доставчиците на плащания и имейли (Stripe, Resend) пазят собствени записи според своите правила, а Stripe съхранява данните за плащанията толкова, колкото изисква финансовото законодателство.

## Кой получава данните ви
Предоставяме данни само на изброените по-долу доставчици на услуги, които ни помагат да поддържаме сайта и да обработваме резервациите, и само доколкото е необходимо. Те действат по наши указания. Ако сте резервирали чрез друга платформа, например Airbnb или Booking.com, за данните, които сте ѝ предоставили, важи нейната политика за поверителност. С тези платформи обменяме само заетите дати, никога вашите лични данни.

## Предаване извън ЕС
Някои от доставчиците ни са установени или използват подизпълнители в държави извън Европейското икономическо пространство (например САЩ). В тези случаи предаването е защитено с гаранциите, които доставчикът предлага, например стандартните договорни клаузи на Европейската комисия или Рамката за защита на данните между ЕС и САЩ.

## Вашите права
Имате право на достъп до данните си, на коригирането или изтриването им, на ограничаване на обработването или възражение срещу него, както и да ги получите в преносим формат. За да упражните тези права, пишете ни на посочения по-горе имейл. Ще отговорим в срок до един месец.

Имате право и да подадете жалба до Комисията за защита на личните данни (www.cpdp.bg) или до надзорния орган във вашата държава.`;

export const DEFAULT_PRIVACY_POLICY = { bg: PRIVACY_POLICY_BG, en: PRIVACY_POLICY_EN };

export const DEFAULT_SETTINGS: SiteSettings = {
  property: {
    name: "Morski Briz Apartment",
    tagline: {
      bg: "Светъл апартамент с гледка към морето във Варна",
      en: "A bright sea-view apartment in Varna",
    },
    description: {
      bg: "Просторен двустаен апартамент на пет минути пеша от плажа и Морската градина. Отворена дневна с кухня, спалня с двойно легло, разтегателен диван и широк балкон с гледка към залива. Идеален за двойки, семейства и дистанционна работа.",
      en: "A spacious one-bedroom apartment a five-minute walk from the beach and the Sea Garden. Open-plan living room and kitchen, a bedroom with a double bed, a sofa bed and a wide balcony overlooking the bay. Ideal for couples, families and remote work.",
    },
    address: "ул. „Примерна“ 12, 9000 Варна, България",
    city: { bg: "Варна", en: "Varna" },
    mapUrl: "https://www.openstreetmap.org/?mlat=43.2049&mlon=27.9187#map=16/43.2049/27.9187",
    latitude: 43.2049,
    longitude: 27.9187,
    bedrooms: 1,
    bathrooms: 1,
    beds: 2,
    areaSqm: 68,
    checkInTime: "15:00",
    checkOutTime: "11:00",
    amenities: [
      "wifi",
      "ac",
      "kitchen",
      "washer",
      "tv",
      "workspace",
      "balcony",
      "seaView",
      "parking",
      "coffee",
      "linens",
      "hairdryer",
      "crib",
      "selfCheckIn",
    ],
    houseRules: {
      bg: "Без пушене в апартамента.\nБез домашни любимци.\nБез партита и събития.\nТишина след 22:00 ч.",
      en: "No smoking inside.\nNo pets.\nNo parties or events.\nQuiet hours after 10 pm.",
    },
    contactEmail: "host@example.com",
    contactPhone: "+359 88 123 4567",
    listings: { airbnb: "", booking: "" },
  },
  homepage: {
    heroTitle: { bg: "Вашият дом край морето", en: "Your home by the sea" },
    heroSubtitle: {
      bg: "Резервирайте директно при домакина — най-добрата цена, без комисионни.",
      en: "Book directly with the host — best price, no booking fees.",
    },
    introTitle: { bg: "Добре дошли", en: "Welcome" },
    introText: {
      bg: "Морски бриз е уютен апартамент в сърцето на Варна, обзаведен с внимание към детайла. Събуждайте се с изгледа към залива, разходете се до плажа и се върнете в спокойна, светла обстановка.",
      en: "Morski Briz is a cosy apartment in the heart of Varna, furnished with attention to detail. Wake up to views of the bay, stroll to the beach and come back to a calm, bright space.",
    },
    highlights: [
      {
        title: { bg: "5 минути до плажа", en: "5 minutes to the beach" },
        text: { bg: "Морската градина и плажът са на крачка.", en: "The Sea Garden and the beach are a short walk away." },
      },
      {
        title: { bg: "Самостоятелно настаняване", en: "Self check-in" },
        text: { bg: "Пристигнете когато ви е удобно с код за достъп.", en: "Arrive whenever suits you with a keypad code." },
      },
      {
        title: { bg: "Бърз интернет", en: "Fast Wi‑Fi" },
        text: { bg: "Оптична връзка и работно място за дистанционна работа.", en: "Fibre connection and a desk for remote work." },
      },
    ],
    locationTitle: { bg: "Отлична локация", en: "A great location" },
    locationText: {
      bg: "В тиха улица в центъра — ресторанти, магазини и Катедралата са на пешеходно разстояние.",
      en: "On a quiet street in the centre — restaurants, shops and the Cathedral are all within walking distance.",
    },
    ctaTitle: { bg: "Готови ли сте за морето?", en: "Ready for the seaside?" },
    ctaText: {
      bg: "Проверете свободните дати и резервирайте за минути.",
      en: "Check availability and book in minutes.",
    },
    // Empty = the built-in text from the dictionaries is shown.
    siteDescription: { bg: "", en: "" },
    footerTagline: { bg: "", en: "" },
    contactSubtitle: { bg: "", en: "" },
    contactResponseTime: { bg: "", en: "" },
  },
  pricing: {
    currency: "EUR",
    baseNightly: 8_000,
    weekendNightly: 9_500,
    cleaningFee: 3_000,
    includedGuests: 2,
    extraGuestNightly: 1_500,
    maxGuests: 4,
    minNights: 2,
    maxNights: 60,
    weeklyDiscountPercent: 10,
    monthlyDiscountPercent: 25,
    bookingWindowDays: 365,
    holdMinutes: 32,
  },
  legal: {
    controllerName: "",
    controllerAddress: "",
    controllerRegistration: "",
    controllerVat: "",
    privacyEmail: "",
    privacyPolicy: { bg: PRIVACY_POLICY_BG, en: PRIVACY_POLICY_EN },
    terms: { bg: "", en: "" },
    updatedOn: "",
  },
};

/**
 * Merges stored settings over the defaults so fields added in later versions always have a value
 * (stored JSON written by an older version simply lacks them).
 */
export function withDefaults(stored: Partial<{ [K in keyof SiteSettings]: Partial<SiteSettings[K]> }>): SiteSettings {
  const d = DEFAULT_SETTINGS;
  const property = { ...d.property, ...stored.property };
  return {
    property: { ...property, listings: { ...d.property.listings, ...stored.property?.listings } },
    homepage: { ...d.homepage, ...stored.homepage },
    pricing: { ...d.pricing, ...stored.pricing },
    legal: { ...d.legal, ...stored.legal },
  };
}

const DEMO_PHOTOS: [string, string, string][] = [
  ["living-room", "Дневна с изглед към морето", "Living room with sea view"],
  ["bedroom", "Спалня с двойно легло", "Bedroom with double bed"],
  ["kitchen", "Напълно оборудвана кухня", "Fully equipped kitchen"],
  ["balcony", "Балкон с гледка към залива", "Balcony overlooking the bay"],
  ["bathroom", "Баня с душ", "Bathroom with walk-in shower"],
  ["beach", "Плажът на 5 минути", "The beach, five minutes away"],
];

export function demoMedia(now: string): MediaItem[] {
  return DEMO_PHOTOS.map(([slug, bg, en], i) => ({
    id: `demo-${slug}`,
    url: `/demo/${slug}.svg`,
    storagePath: null,
    alt: { bg, en },
    sortOrder: i,
    inCarousel: i < 4,
    inGallery: true,
    createdAt: now,
  }));
}

export const AMENITY_KEYS = [
  "wifi",
  "ac",
  "heating",
  "kitchen",
  "dishwasher",
  "washer",
  "tv",
  "workspace",
  "balcony",
  "seaView",
  "parking",
  "elevator",
  "coffee",
  "linens",
  "hairdryer",
  "iron",
  "crib",
  "selfCheckIn",
] as const;

export type AmenityKey = (typeof AMENITY_KEYS)[number];
