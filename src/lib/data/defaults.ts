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
  // From the apartment's public listing (December 2026) and its photos. Contact details stay empty until the owner adds them.
  property: {
    name: "Top Apartments Burgas",
    tagline: {
      bg: "Апартамент с две спални в самия център на Бургас",
      en: "A two-bedroom apartment in the very centre of Burgas",
    },
    description: {
      bg: "Просторен апартамент от 64 кв.м на втория етаж на ул. „Лермонтов“, в самия център на Бургас. Има две спални — с двойно легло и с две единични легла — и всекидневна с ъглов диван и голяма маса. Кухнята е с фурна, котлони, хладилник, кафемашина и пералня.\n\nПрозорците са шумоизолирани, а в апартамента има климатик, отопление и безплатен Wi‑Fi. Подходящ е за семейства и компании до 7 души. Главната улица, музеите и катедралата са на няколко минути пеша, а плажът и Морската градина — на около 10 минути.",
      en: "A spacious 64 m² apartment on the second floor on Lermontov Street, in the very centre of Burgas. It has two bedrooms, one with a double bed and one with two single beds, and a living room with a corner sofa and a large table. The kitchen has an oven, a hob, a fridge, a coffee machine and a washing machine.\n\nThe windows are soundproofed, and the apartment has air conditioning, heating and free Wi‑Fi. It suits families and groups of up to 7. The main street, the museums and the cathedral are a few minutes away on foot, and the beach and the Sea Garden are about 10 minutes away.",
    },
    address: "ул. „Лермонтов“ 29, 8000 Бургас, България",
    city: { bg: "Бургас", en: "Burgas" },
    mapUrl: "https://maps.app.goo.gl/pssVMFyR8wePuXoh9",
    latitude: 42.4944277,
    longitude: 27.474425,
    bedrooms: 2,
    bathrooms: 1,
    beds: 3,
    areaSqm: 64,
    checkInTime: "14:00",
    checkOutTime: "12:00",
    amenities: ["wifi", "ac", "heating", "kitchen", "coffee", "washer", "tv", "balcony", "linens", "iron", "crib"],
    houseRules: {
      bg: "Без пушене в апартамента.\nБез домашни любимци.",
      en: "No smoking inside.\nNo pets.",
    },
    contactEmail: "",
    contactPhone: "",
    listings: { airbnb: "", booking: "https://www.booking.com/hotel/bg/apartament-top-tsentr-burgas.bg.html" },
  },
  homepage: {
    heroTitle: { bg: "В сърцето на Бургас", en: "In the heart of Burgas" },
    heroSubtitle: {
      bg: "Две спални, до 7 гости, на 10 минути пеша от морето. Резервирайте директно при домакина.",
      en: "Two bedrooms, up to 7 guests, a 10-minute walk from the sea. Book directly with the host.",
    },
    introTitle: { bg: "Добре дошли в Бургас", en: "Welcome to Burgas" },
    introText: {
      bg: "Апартаментът е на ул. „Лермонтов“, до Историческия и Природонаучния музей. Излизате от входа и сте в центъра: главната улица „Александровска“ е на 3 минути, а по пешеходната „Богориди“ се стига до Морската градина и плажа. Гарата и Автогара Юг също са на под 10 минути пеша.",
      en: "The apartment is on Lermontov Street, beside the History Museum and the Natural History Museum. Step outside and you are in the centre: Aleksandrovska, the main street, is 3 minutes away, and the pedestrian Bogoridi Street leads to the Sea Garden and the beach. The railway station and the South Bus Station are also under 10 minutes on foot.",
    },
    // "What's nearby" signs. Sights and museums first, ranked by how many of 17 travel guides list them
    // (December 2026; counts and sources in docs/ATTRACTIONS.md). Food, shops and transport follow.
    // "about" marks an estimated travel time; the others are routes from the door (OpenStreetMap).
    highlights: [
      { title: { bg: "Морска градина", en: "Sea Garden" }, text: { bg: "10 мин пеша · паркът край морето, открит през 1910 г.", en: "10 min walk · the seaside park, opened in 1910" } },
      { title: { bg: "Археологически музей", en: "Archaeological Museum" }, text: { bg: "3 мин пеша · тракийски, гръцки и римски находки", en: "3 min walk · Thracian, Greek and Roman finds" } },
      { title: { bg: "Остров Света Анастасия", en: "St Anastasia Island" }, text: { bg: "с корабче от пристанището · манастир, музей и фар", en: "by boat from the port · monastery, museum and lighthouse" } },
      { title: { bg: "Етнографски музей", en: "Ethnographic Museum" }, text: { bg: "5 мин пеша · носии от региона в къща от 1873 г.", en: "5 min walk · regional costumes in a house from 1873" } },
      { title: { bg: "Атанасовско езеро", en: "Lake Atanasovsko" }, text: { bg: "около 10 мин с кола · розово солено езеро с кал и луга", en: "about 10 min by car · pink salt lake with mud and brine pools" } },
      { title: { bg: "Катедрала „Св. св. Кирил и Методий“", en: "Sts Cyril and Methodius Cathedral" }, text: { bg: "4 мин пеша · главният храм на града, от 1907 г.", en: "4 min walk · the city’s main church, completed in 1907" } },
      { title: { bg: "Моста на Бургас", en: "The Pier of Burgas" }, text: { bg: "16 мин пеша · близо 300 метра навътре в морето", en: "16 min walk · almost 300 metres out over the sea" } },
      { title: { bg: "Акве Калиде", en: "Aquae Calidae" }, text: { bg: "около 20 мин с кола · римски терми и музей", en: "about 20 min by car · Roman baths and museum" } },
      { title: { bg: "Природонаучен музей", en: "Natural History Museum" }, text: { bg: "2 мин пеша · птици, минерали и бургаските езера", en: "2 min walk · birds, minerals and the Burgas lakes" } },
      { title: { bg: "Исторически музей", en: "History Museum" }, text: { bg: "1 мин пеша · историята на града, в съседната сграда", en: "1 min walk · the story of the city, right next door" } },
      { title: { bg: "Природен център „Пода“", en: "Poda Nature Centre" }, text: { bg: "16 мин с кола · наблюдение на птици край езерата", en: "16 min by car · birdwatching among the lakes" } },
      { title: { bg: "Арменска църква „Свети Кръст“", en: "Armenian Church of the Holy Cross" }, text: { bg: "3 мин пеша · храм от средата на XIX век", en: "3 min walk · a church from the mid-19th century" } },
      { title: { bg: "Авиомузей Бургас", en: "Burgas Aviation Museum" }, text: { bg: "около 18 мин с кола · самолети, в които може да се влезе", en: "about 18 min by car · aircraft you can step inside" } },
      { title: { bg: "Художествена галерия „Петко Задгорски“", en: "Petko Zadgorski Art Gallery" }, text: { bg: "5 мин пеша · българско изкуство в бившата синагога", en: "5 min walk · Bulgarian art in the former synagogue" } },
      { title: { bg: "Бургаският фар", en: "Burgas Lighthouse" }, text: { bg: "около 25 мин пеша · пристанищният фар, от края на XIX век", en: "about 25 min walk · the harbour light, from the late 19th century" } },
      { title: { bg: "Централен плаж", en: "Central Beach" }, text: { bg: "11 мин пеша · пясъкът под Морската градина", en: "11 min walk · the sands below the Sea Garden" } },
      { title: { bg: "Главна улица „Александровска“", en: "Aleksandrovska main street" }, text: { bg: "3 мин пеша · магазини и кафенета без коли", en: "3 min walk · car-free shops and cafés" } },
      { title: { bg: "Пешеходна улица „Богориди“", en: "Bogoridi pedestrian street" }, text: { bg: "4 мин пеша · пътят към Морската градина", en: "4 min walk · the way to the Sea Garden" } },
      { title: { bg: "Деултум – Дебелт", en: "Deultum–Debelt" }, text: { bg: "около 30 мин с кола · останки от римски град", en: "about 30 min by car · remains of a Roman town" } },
      { title: { bg: "Паметник „Альоша“", en: "Alyosha Monument" }, text: { bg: "9 мин пеша · на площад „Тройката“", en: "9 min walk · on Troikata square" } },
      { title: { bg: "Научен център „ПланетУм“", en: "PlanetUm science centre" }, text: { bg: "21 мин пеша · наука на живо, за деца", en: "21 min walk · hands-on science for children" } },
      { title: { bg: "Къща музей „Петя Дубарова“", en: "Petya Dubarova House Museum" }, text: { bg: "около 10 мин пеша · домът на младата поетеса", en: "about 10 min walk · the home of the young poet" } },
      { title: { bg: "Зоопарк Бургас", en: "Burgas Zoo" }, text: { bg: "22 мин с кола · над 60 вида животни", en: "22 min by car · more than 60 species" } },
      { title: { bg: "Пристанище Бургас", en: "Port of Burgas" }, text: { bg: "21 мин пеша · Морска гара и корабчето до острова", en: "21 min walk · the sea station and the island boat" } },
      { title: { bg: "Храм „Света Богородица“", en: "Church of the Holy Virgin" }, text: { bg: "4 мин пеша · тих храм със стенописи", en: "4 min walk · a quiet church with frescoes" } },
      { title: { bg: "Музей на невъзможното", en: "Museum of the Impossible" }, text: { bg: "2 мин пеша · илюзии и опити, на нашата улица", en: "2 min walk · illusions and experiments, on our street" } },
      { title: { bg: "Галерия-музей „Георги Баев“", en: "Georgi Baev Gallery-Museum" }, text: { bg: "около 10 мин пеша · картините на Георги Баев", en: "about 10 min walk · the paintings of Georgi Baev" } },
      { title: { bg: "Музей на солта", en: "Museum of Salt" }, text: { bg: "около 10 мин с кола · при солниците на Атанасовското езеро", en: "about 10 min by car · at the Lake Atanasovsko saltworks" } },
      { title: { bg: "Happy Bar & Grill, ул. „Богориди“", en: "Happy Bar & Grill, Bogoridi St" }, text: { bg: "8 мин пеша · 9 700+ отзива в Google", en: "8 min walk · 9,700+ Google reviews" } },
      { title: { bg: "Ресторант „Нептун“ на плажа", en: "Neptune beach restaurant" }, text: { bg: "11 мин пеша · 2 700+ отзива в Google", en: "11 min walk · 2,700+ Google reviews" } },
      { title: { bg: "Мол Галерия", en: "Mall Galleria" }, text: { bg: "8 мин с кола · 13 000+ отзива в Google", en: "8 min by car · 13,000+ Google reviews" } },
      { title: { bg: "Мол Бургас Плаза", en: "Mall Burgas Plaza" }, text: { bg: "11 мин с кола · 10 500+ отзива в Google", en: "11 min by car · 10,500+ Google reviews" } },
      { title: { bg: "Автогара Юг", en: "South Bus Station" }, text: { bg: "8 мин пеша", en: "8 min walk" } },
      { title: { bg: "Централна гара Бургас", en: "Burgas Central Station" }, text: { bg: "9 мин пеша", en: "9 min walk" } },
      { title: { bg: "Летище Бургас", en: "Burgas Airport" }, text: { bg: "18 мин с кола · 8 000+ отзива в Google", en: "18 min by car · 8,000+ Google reviews" } },
    ],
    locationTitle: { bg: "Всичко е наблизо", en: "Everything is close by" },
    locationText: {
      bg: "Ул. „Лермонтов“ е в централната градска част. Плажът, Морската градина, магазините, ресторантите и гарата са на пешеходно разстояние.",
      en: "Lermontov Street is in the city centre. The beach, the Sea Garden, shops, restaurants and the railway station are all within walking distance.",
    },
    ctaTitle: { bg: "Готови ли сте за Бургас?", en: "Ready for Burgas?" },
    ctaText: {
      bg: "Проверете свободните дати и резервирайте за минути.",
      en: "Check availability and book in minutes.",
    },
    // Empty = the built-in text from the dictionaries is shown.
    siteDescription: {
      bg: "Апартамент с две спални в центъра на Бургас, за до 7 гости, на 10 минути пеша от плажа и Морската градина. Директна резервация при домакина.",
      en: "Two-bedroom apartment in the centre of Burgas for up to 7 guests, a 10-minute walk from the beach and the Sea Garden. Book directly with the host.",
    },
    footerTagline: { bg: "", en: "" },
    contactSubtitle: { bg: "", en: "" },
    contactResponseTime: { bg: "", en: "" },
  },
  pricing: {
    currency: "EUR",
    // The owner's price: EUR 45 a night for the whole apartment, any day and any number of guests, no fees.
    baseNightly: 4_500,
    weekendNightly: null,
    cleaningFee: 0,
    includedGuests: 7,
    extraGuestNightly: 0,
    maxGuests: 7,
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

// The first four are landscape photos: they fill the wide carousel without losing the subject.
const STARTER_PHOTOS: [string, string, string][] = [
  ["kitchen-counter", "Кухненски плот с кафемашина", "Kitchen counter with coffee machine"],
  ["double-bedroom", "Спалня с двойно легло", "Bedroom with a double bed"],
  ["twin-bedroom", "Спалня с две единични легла", "Bedroom with two single beds"],
  ["sofa", "Ъглов диван с възглавници", "Corner sofa with cushions"],
  ["living-room", "Всекидневна с ъглов диван и телевизор", "Living room with corner sofa and TV"],
  ["kitchen", "Кухня с фурна и пералня", "Kitchen with oven and washing machine"],
  ["kitchen-bar", "Кухненски бар със столове", "Kitchen bar with stools"],
  ["dining-area", "Всекидневна и кухненски бар", "Living area and kitchen bar"],
  ["double-bed", "Двойно легло с кърпи", "Double bed with towels"],
  ["twin-bedroom-2", "Единични легла и нощен шкаф", "Single beds and bedside table"],
  ["fridge", "Хладилник, кана и фурна", "Fridge, kettle and oven"],
  ["wardrobe", "Гардероб с огледало", "Wardrobe with mirror"],
  ["bathroom", "Баня с мивка и огледало", "Bathroom with washbasin and mirror"],
  ["shower", "Душ", "Shower"],
  ["city-street", "Чадърите над главната улица в Бургас", "Umbrellas over the main street in Burgas"],
  ["beach", "Плажът в Бургас", "The beach in Burgas"],
];

export function demoMedia(now: string): MediaItem[] {
  return STARTER_PHOTOS.map(([slug, bg, en], i) => ({
    id: `demo-${slug}`,
    url: `/photos/${slug}.jpg`,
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
