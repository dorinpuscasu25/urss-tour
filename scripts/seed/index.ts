/** Pune conținutul inițial. Se poate rula oricând: nu atinge ce există deja. */
import { count } from "drizzle-orm";
import { cleanDoc, cleanProps } from "../../src/server/clean";
import { db, pool } from "../../src/server/db";
import { hashPassword } from "../../src/server/password";
import { admins, documents, media, settings } from "../../src/server/schema";
import { allGroups } from "../../src/lib/settings-defs";
import { newId, type DocContent, type Kind, type L, type Props } from "../../src/lib/types";
import { articleBlocks, articleInfo, articles } from "./articles";
import { bookingBlock, pages, reviewsBlock, t } from "./pages";
import { settingsSeed } from "./settings";
import { images, tours } from "./tours-ro";
import { en, ru } from "./tours-translated";

const empty = async (table: typeof admins | typeof documents) => (await db.select({ value: count() }).from(table))[0].value === 0;
const block = ([type, props, style = {}]: [string, Props, Props?]) => ({ id: newId(), type, props, style });

if (await empty(admins)) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) throw new Error("Pune în .env ADMIN_EMAIL și ADMIN_PASSWORD (minimum 10 caractere).");
  await db.insert(admins).values({ name: "Administrator", email: ADMIN_EMAIL.toLowerCase(), passwordHash: await hashPassword(ADMIN_PASSWORD) });
  console.log(`Am creat administratorul ${ADMIN_EMAIL}.`);
}

for (const group of allGroups)
  await db.insert(settings).values({ key: group.key, value: cleanProps(group.fields, settingsSeed[group.key]) }).onConflictDoNothing();

if (await empty(documents)) {
  const now = new Date();
  const save = (kind: Kind, content: DocContent, position: number, locked = false) => {
    const clean = { ...cleanDoc(kind, content), slug: content.slug };
    return db.insert(documents).values({ kind, slug: content.slug, locked, position, draft: clean, published: clean, dirty: false, publishedAt: now });
  };
  for (const [i, page] of pages.entries())
    await save("page", { slug: page.slug, info: { title: page.title }, seo: page.seo ?? {}, blocks: page.blocks.map(block) }, i, page.locked);

  const categoryIds: Record<string, string> = { Urban: "urban", Istorie: "istorie", Transfer: "transfer", "Drum lung": "drum-lung" };
  for (const [i, tour] of tours.entries()) {
    const [e, r] = [en[i], ru[i]];
    const items = (ro: string[], enItems: string[], ruItems: string[]) => ro.map((text, j) => ({ text: t(text, enItems[j], ruItems[j]) }));
    const stops = tour.itinerary
      ? tour.itinerary.map((day, j) => ({ label: t(day.label, e.itinerary![j][0], r.itinerary![j][0]), title: t(day.title, e.itinerary![j][1], r.itinerary![j][1]), image: day.image, activities: items(day.activities, e.itinerary![j][2], r.itinerary![j][2]) }))
      : tour.route.map((stop, j) => ({ label: t(stop.time, e.route[j][0], r.route[j][0]), title: t(stop.title, e.route[j][1], r.route[j][1]), image: tour.hero, activities: [{ text: t(stop.text, e.route[j][2], r.route[j][2]) }] }));
    const same = (key: "title" | "shortTitle" | "summary" | "duration" | "group" | "location" | "label"): L => t(tour[key], e[key], r[key]);
    await save("tour", {
      slug: tour.slug, seo: {},
      info: { visible: true, title: same("title"), shortTitle: same("shortTitle"), image: tour.hero, summary: same("summary"), price: tour.price, priceUnit: t("grup", "group", "группа"), duration: same("duration"), group: same("group"), location: same("location"), start: t("Chișinău", "Chișinău", "Кишинёв"), category: categoryIds[tour.category], label: same("label") },
      blocks: ([
        ["tourHero", { button: t("Rezervă această expediție", "Book this expedition", "Забронировать экспедицию"), url: "#rezervare" }],
        ["tourStory", { kicker: t("De ce această rută", "Why this route", "Почему этот маршрут"), title: t("Nu este doar un tur.", "Not just a tour.", "Это не просто тур."), lead: t(tour.description, e.description, r.description),
          text: t("Înainte de plecare discutăm cu tine despre interese, ritm și orice nevoie specială. Itinerarul de mai jos este punctul de pornire — experiența finală rămâne personală.", "Before departure we talk with you about interests, pace and any special needs. The itinerary below is a starting point — the final experience stays personal.", "Перед выездом мы обсуждаем с вами интересы, темп и любые особые потребности. Маршрут ниже — отправная точка, а итоговый опыт остаётся личным."),
          items: tour.highlights.map((h, j) => ({ title: t(h.title, e.highlights[j][0], r.highlights[j][0]), text: t(h.text, e.highlights[j][1], r.highlights[j][1]) })) }, { anchor: "poveste", navLabel: t("Poveste", "Story", "История") }],
        ["gallery", { kicker: t("Jurnal vizual", "Visual journal", "Визуальный дневник"), title: t("Privește mai aproape.", "Take a closer look.", "Посмотрите ближе."), text: t("Apasă pe orice fotografie pentru galeria completă.", "Tap any photo for the full gallery.", "Нажмите на фото, чтобы открыть всю галерею."),
          images: tour.gallery.map((image, j) => ({ image, alt: t(`${tour.title}, fotografia ${j + 1}`, `${e.title}, photo ${j + 1}`, `${r.title}, фото ${j + 1}`) })) }, { anchor: "galerie", navLabel: t("Galerie", "Gallery", "Галерея") }],
        ["itinerary", { kicker: t("Plan orientativ", "Indicative plan", "Примерный план"), title: t("Firul călătoriei.", "The thread of the journey.", "Нить путешествия."), text: t("Programul este orientativ. Păstrăm timp pentru opriri, întrebări și povești.", "The schedule is indicative. We keep time for stops, questions and stories.", "Программа ориентировочная. Оставляем время на остановки, вопросы и истории."), items: stops }, { anchor: "traseu", navLabel: t("Traseu", "Route", "Маршрут") }],
        ["included", { kicker: t("Fără litere mici", "No small print", "Без мелкого шрифта"), title: t("Ce intră în preț.", "What the price covers.", "Что входит в цену."), text: t("Confirmăm toate detaliile și costul final înainte să rezervi. Pentru grupuri mai mari, pregătim o ofertă separată.", "We confirm all details and the final cost before you book. For larger groups we prepare a separate offer.", "Подтверждаем все детали и итоговую стоимость до бронирования. Для больших групп готовим отдельное предложение."),
          yesTitle: t("Inclus", "Included", "Включено"), yes: items(tour.included, e.included, r.included), noTitle: t("Neinclus", "Not included", "Не включено"), no: items(tour.notIncluded, e.notIncluded, r.notIncluded) }, { anchor: "inclus", navLabel: t("Inclus", "Included", "Включено") }],
        reviewsBlock, bookingBlock(true),
      ] as [string, Props, Props?][]).map(block),
    }, i);
  }

  for (const [i, article] of articles.entries())
    await save("article", { slug: article.slug, info: articleInfo(article, images[article.image]), seo: {}, blocks: articleBlocks(article) }, i);

  // Fotografiile folosite deja pe site apar și în biblioteca de imagini.
  const names: Record<string, string> = {};
  const collect = (value: unknown, name: string): void => {
    if (typeof value === "string" && value.startsWith("https://images.unsplash.com/")) names[value] ??= name;
    else if (value && typeof value === "object") for (const v of Object.values(value)) collect(v, name);
  };
  for (const tour of tours) collect(tour, tour.shortTitle);
  for (const article of articles) collect(images[article.image], article.title.ro!);
  for (const page of pages) collect(page.blocks, page.title.ro!);
  for (const [url, name] of Object.entries(names)) await db.insert(media).values({ name, url }).onConflictDoNothing();
  console.log(`Am pus ${pages.length} pagini, ${tours.length} tururi și ${Object.keys(names).length} fotografii.`);
}
await pool.end();
