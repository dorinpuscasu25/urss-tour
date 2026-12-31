import { area, emptyProps, image, isTranslated, link, list, rich, select, text, toggle, type Field } from "./fields";
import { newId, type Block, type BlockStyle, type L, type Props } from "@/lib/types";

export type BlockDef = {
  type: string;
  label: string;
  description: string;
  icon: string;
  group: "De bază" | "Secțiuni" | "Tururi și rezervări";
  fields: Field[];
  /** Conținut de pornire, ca blocul nou să arate bine din prima. */
  start?: Props;
  startStyle?: BlockStyle;
  /** Blocul are sens doar pe pagina unui tur sau a unui articol. */
  only?: "tour" | "article";
};

const kicker = text("kicker", "Text mic deasupra titlului");
const title = area("title", "Titlu");
const button = (n = "", label = "Buton"): Field[] => [text(`button${n}`, `${label}: text`), link(`url${n}`, `${label}: unde duce`)];
const ro = (value: string): L => ({ ro: value });

export const blocks: BlockDef[] = [
  { type: "heading", label: "Titlu", description: "Un titlu cu text scurt alături", icon: "Heading", group: "De bază",
    fields: [kicker, title, area("text", "Text alături"), select("align", "Aliniere", { left: "Stânga", center: "Centru" })],
    start: { title: ro("Titlul secțiunii") } },
  { type: "text", label: "Text", description: "Paragrafe, liste, linkuri", icon: "Text", group: "De bază",
    fields: [rich("body", "Text"), select("width", "Lățime", { narrow: "Îngustă, ușor de citit", wide: "Lată" })],
    start: { body: ro("<p>Scrie aici textul tău.</p>") } },
  { type: "image", label: "Imagine", description: "O fotografie mare, cu descriere", icon: "Image", group: "De bază",
    fields: [image("image", "Fotografie"), text("alt", "Ce se vede în fotografie", { help: "Ajută Google și persoanele care nu văd imaginea." }), text("caption", "Text sub fotografie"),
      select("size", "Mărime", { wide: "Normală", full: "Pe toată lățimea", narrow: "Mică" })] },
  { type: "buttons", label: "Butoane", description: "Unul sau mai multe butoane", icon: "MousePointerClick", group: "De bază",
    fields: [list("items", "Butoane", "label", [text("label", "Text"), link("url", "Unde duce"), select("look", "Aspect", { solid: "Roșu", outline: "Contur" })], { add: "Adaugă buton" }),
      select("align", "Aliniere", { left: "Stânga", center: "Centru" })],
    start: { items: [{ label: ro("Vezi expedițiile"), url: "/expeditii", look: "solid" }] } },
  { type: "columns", label: "Coloane", description: "2, 3 sau 4 coloane cu poză și text", icon: "Columns3", group: "De bază",
    fields: [select("count", "Câte coloane pe rând", { "2": "2", "3": "3", "4": "4" }),
      list("items", "Coloane", "title", [image("image", "Fotografie"), text("title", "Titlu"), rich("body", "Text"), text("button", "Buton: text"), link("url", "Buton: unde duce")], { add: "Adaugă coloană" })],
    start: { count: "3", items: [1, 2, 3].map((n) => ({ image: "", title: ro(`Coloana ${n}`), body: ro("<p>Scrie aici câteva cuvinte.</p>"), button: ro(""), url: "" })) } },
  { type: "gallery", label: "Galerie foto", description: "Fotografii care se deschid mare", icon: "Images", group: "De bază",
    fields: [kicker, title, area("text", "Text alături"), list("images", "Fotografii", "alt", [image("image", "Fotografie"), text("alt", "Ce se vede în fotografie")], { add: "Adaugă fotografie" })],
    start: { kicker: ro("Jurnal vizual"), title: ro("Privește mai aproape."), text: ro("Apasă pe orice fotografie pentru galeria completă.") } },
  { type: "video", label: "Video", description: "Un clip de pe YouTube sau Vimeo", icon: "Play", group: "De bază",
    fields: [text("url", "Linkul clipului", { plain: true, placeholder: "https://www.youtube.com/watch?v=…", help: "Copiază adresa clipului din browser." }), text("caption", "Text sub clip")] },
  { type: "map", label: "Hartă", description: "Harta Google pentru o adresă", icon: "MapPin", group: "De bază",
    fields: [text("address", "Adresa", { plain: true, placeholder: "Str. Vlaicu Pârcălab 45, Chișinău" })],
    start: { address: "Str. Vlaicu Pârcălab 45, Chișinău" } },
  { type: "spacer", label: "Spațiu", description: "Loc liber între secțiuni", icon: "MoveVertical", group: "De bază",
    fields: [select("size", "Înălțime", { small: "Mică", medium: "Medie", large: "Mare" }), toggle("line", "Arată o linie")] },

  { type: "hero", label: "Copertă mare", description: "Fotografie pe tot ecranul cu titlu", icon: "PanelTop", group: "Secțiuni",
    fields: [kicker, title, area("accent", "Titlu, partea roșie"), area("text", "Text"), image("image", "Fotografie de fundal"), text("alt", "Ce se vede în fotografie"),
      ...button("", "Butonul roșu"), ...button("2", "Al doilea buton"),
      area("stamp", "Ștampilă rotundă"), text("badge", "Lângă ștampilă: titlu"), text("badgeText", "Lângă ștampilă: text"), text("number", "Număr mare în fundal", { plain: true })],
    start: { title: ro("Titlul paginii."), accent: ro("Partea roșie."), text: ro("Câteva cuvinte despre pagină.") } },
  { type: "pageHero", label: "Antet de pagină", description: "Titlu mare, fără fotografie", icon: "Type", group: "Secțiuni",
    fields: [kicker, title, area("text", "Text"), ...button(), ...button("2", "Al doilea buton"), text("number", "Număr mare în fundal", { plain: true }), select("width", "Lățime", { wide: "Lată", narrow: "Îngustă" })],
    start: { title: ro("Titlul paginii") } },
  { type: "imageText", label: "Fotografie și text", description: "Poză într-o parte, text în cealaltă", icon: "PanelLeft", group: "Secțiuni",
    fields: [image("image", "Fotografie"), text("alt", "Ce se vede în fotografie"), select("side", "Fotografia stă în", { left: "Stânga", right: "Dreapta" }), kicker, title, area("lead", "Text evidențiat"), rich("body", "Text"), ...button()],
    start: { title: ro("Titlul secțiunii"), body: ro("<p>Scrie aici textul tău.</p>") } },
  { type: "values", label: "Avantaje numerotate", description: "Carduri 01, 02, 03…", icon: "LayoutGrid", group: "Secțiuni",
    fields: [kicker, title, list("items", "Carduri", "title", [text("title", "Titlu"), area("text", "Text")], { add: "Adaugă card" })],
    start: { title: ro("De ce noi"), items: [1, 2, 3, 4].map((n) => ({ title: ro(`Avantajul ${n}`), text: ro("Scurtă explicație.") })) }, startStyle: { background: "sand" } },
  { type: "manifesto", label: "Text și listă de principii", description: "Text în stânga, listă în dreapta", icon: "ListOrdered", group: "Secțiuni",
    fields: [kicker, title, area("text", "Text"), list("items", "Listă", "title", [text("title", "Titlu"), area("text", "Text")], { add: "Adaugă rând" })],
    start: { title: ro("Titlul secțiunii"), items: [1, 2, 3].map((n) => ({ title: ro(`Principiul ${n}`), text: ro("Scurtă explicație.") })) }, startStyle: { background: "ink" } },
  { type: "journal", label: "Articole", description: "Cardurile articolelor din Jurnal", icon: "Newspaper", group: "Secțiuni",
    fields: [kicker, title, area("text", "Text alături"),
      select("mode", "Ce articole arăt", { first: "Primele din listă", chosen: "Le aleg eu", all: "Toate" }),
      select("count", "Câte articole", { "3": "3", "6": "6", "9": "9" }, { when: ["mode", "first"] }),
      { name: "articles", label: "Articolele alese", type: "articles", when: ["mode", "chosen"] }, ...button()],
    start: { title: ro("Din jurnal"), mode: "first", count: "3" } },
  { type: "articleHero", label: "Începutul articolului", description: "Titlul, rezumatul și fotografia articolului", icon: "PanelTop", group: "Secțiuni", only: "article", fields: [] },
  { type: "story", label: "Poveste cu casetă", description: "Text mare și o casetă alături", icon: "BookOpen", group: "Secțiuni",
    fields: [kicker, title, area("text", "Text"), ...button(), text("noteKicker", "Casetă: text mic"), area("note", "Casetă: text"), text("noteLink", "Casetă: text link"), link("noteUrl", "Casetă: unde duce")],
    start: { title: ro("Povestea noastră"), text: ro("Scrie aici povestea.") } },
  { type: "cta", label: "Îndemn la acțiune", description: "Bandă roșie cu un buton", icon: "Megaphone", group: "Secțiuni",
    fields: [kicker, title, area("text", "Text"), ...button()],
    start: { title: ro("Hai să vorbim."), text: ro("Spune-ne ce te face curios."), button: ro("Scrie-ne"), url: "/contact" }, startStyle: { background: "red" } },
  { type: "faq", label: "Întrebări frecvente", description: "Întrebări care se deschid la click", icon: "CircleHelp", group: "Secțiuni",
    fields: [kicker, title, list("items", "Întrebări", "question", [text("question", "Întrebare"), rich("answer", "Răspuns")], { add: "Adaugă întrebare" })],
    start: { title: ro("Întrebări frecvente"), items: [{ question: ro("Cum rezerv un tur?"), answer: ro("<p>Scrie aici răspunsul.</p>") }] } },
  { type: "reviews", label: "Recenzii", description: "Recenziile din meniul „Recenzii”", icon: "Quote", group: "Secțiuni",
    fields: [kicker, title, area("text", "Text alături")],
    start: { kicker: ro("Din experiența călătorilor"), title: ro("Povești de după drum."), text: ro("Impresii de la cei care au călătorit cu noi.") } },

  { type: "tours", label: "Lista de tururi", description: "Cardurile tururilor", icon: "Compass", group: "Tururi și rezervări",
    fields: [kicker, title, area("text", "Text alături"),
      select("mode", "Ce tururi arăt", { first: "Primele din listă", chosen: "Le aleg eu", catalog: "Toate, cu filtre pe categorii" }),
      select("count", "Câte tururi", { "2": "2", "4": "4", "6": "6", "8": "8" }, { when: ["mode", "first"] }),
      { name: "tours", label: "Tururile alese", type: "tours", when: ["mode", "chosen"] }, ...button()],
    start: { title: ro("Expedițiile noastre"), mode: "first", count: "4" } },
  { type: "booking", label: "Formular de rezervare", description: "Text și formular, pe fundal închis", icon: "CalendarCheck", group: "Tururi și rezervări",
    fields: [kicker, title, rich("body", "Text")],
    start: { kicker: ro("Următorul pas"), title: ro("Vrei să pleci într-o expediție?"), body: ro("<p>Lasă-ne datele tale și te contactăm pentru detalii.</p>") }, startStyle: { background: "ink", anchor: "rezervare" } },
  { type: "contact", label: "Contact", description: "Date de contact și formular", icon: "Mail", group: "Tururi și rezervări",
    fields: [list("items", "Date de contact", "label", [text("label", "Etichetă"), area("value", "Text"), link("url", "Link", { help: "De ex. tel:+37360000000 sau mailto:adresa@email.md" })], { add: "Adaugă" }), area("note", "Notă sub date")],
    start: { items: [{ label: ro("Telefon"), value: ro("+373 60 000 000"), url: "tel:+37360000000" }] } },
  { type: "tourHero", label: "Coperta turului", description: "Fotografia, titlul și datele turului", icon: "PanelTop", group: "Tururi și rezervări", only: "tour",
    fields: [text("button", "Textul butonului"), link("url", "Unde duce butonul")], start: { button: ro("Rezervă această expediție"), url: "#rezervare" } },
  { type: "tourStory", label: "Povestea turului", description: "Descriere și puncte forte", icon: "BookOpen", group: "Tururi și rezervări",
    fields: [kicker, title, area("lead", "Text evidențiat"), area("text", "Text"), list("items", "Puncte forte", "title", [text("title", "Titlu"), area("text", "Text")], { add: "Adaugă punct forte" })],
    start: { kicker: ro("De ce această rută"), title: ro("Nu este doar un tur."), lead: ro("Descrie turul în câteva fraze."), items: [1, 2, 3].map((n) => ({ title: ro(`Punct forte ${n}`), text: ro("Scurtă explicație.") })) }, startStyle: { anchor: "poveste", navLabel: ro("Poveste") } },
  { type: "itinerary", label: "Traseu / program", description: "Opriri sau zile, cu poză", icon: "Route", group: "Tururi și rezervări",
    fields: [kicker, title, area("text", "Text alături"), list("items", "Opriri", "title", [text("label", "Ora sau ziua"), text("title", "Titlu"), image("image", "Fotografie"), list("activities", "Activități", "text", [area("text", "Activitate")], { add: "Adaugă activitate" })], { add: "Adaugă oprire" })],
    start: { kicker: ro("Plan orientativ"), title: ro("Firul călătoriei."), items: [{ label: ro("09:00"), title: ro("Plecarea"), image: "", activities: [{ text: ro("Descrie ce se întâmplă.") }] }] }, startStyle: { anchor: "traseu", navLabel: ro("Traseu") } },
  { type: "included", label: "Inclus / neinclus", description: "Ce intră și ce nu intră în preț", icon: "ListChecks", group: "Tururi și rezervări",
    fields: [kicker, title, area("text", "Text"), text("yesTitle", "Titlu listă inclus"), list("yes", "Inclus", "text", [text("text", "Text")], { add: "Adaugă" }), text("noTitle", "Titlu listă neinclus"), list("no", "Neinclus", "text", [text("text", "Text")], { add: "Adaugă" })],
    start: { kicker: ro("Fără litere mici"), title: ro("Ce intră în preț."), yesTitle: ro("Inclus"), yes: [{ text: ro("Ghid local") }], noTitle: ro("Neinclus"), no: [{ text: ro("Mese") }] }, startStyle: { anchor: "inclus", navLabel: ro("Inclus") } },
];
export const blockDef = (type: string) => blocks.find((b) => b.type === type);

/** Datele turului: apar pe copertă, pe carduri și în filtre. */
export const tourFields: Field[] = [
  toggle("visible", "Turul apare pe site"),
  area("title", "Numele turului"),
  text("shortTitle", "Nume scurt"),
  image("image", "Fotografia principală"),
  area("summary", "Descriere scurtă", { help: "Apare pe card și pe copertă." }),
  { name: "price", label: "Preț de la (€)", type: "number" },
  text("priceUnit", "Prețul este pentru", { placeholder: "grup / persoană" }),
  text("duration", "Durată"),
  text("group", "Mărimea grupului"),
  text("location", "Locul"),
  text("start", "Punct de pornire"),
  { name: "category", label: "Categorie", type: "category", help: "Categoriile se schimbă din Setări." },
  text("label", "Etichetă pe card", { help: "De ex. „Nou” sau „Cel mai ales”. Las-o goală ca să nu apară." }),
];
/** Datele articolului: apar la începutul lui și pe carduri. */
export const articleFields: Field[] = [
  toggle("visible", "Articolul apare pe site"),
  area("title", "Titlul articolului"),
  text("tag", "Etichetă", { help: "De ex. „Ghid practic · 5 min”." }),
  area("summary", "Rezumat", { help: "Apare pe card și sub titlu." }),
  image("image", "Fotografia principală"),
  text("alt", "Ce se vede în fotografie"),
];
export const pageFields: Field[] = [text("title", "Numele paginii")];
export const seoFields: Field[] = [
  text("title", "Titlul în Google", { help: "Dacă rămâne gol, se folosește numele paginii." }),
  area("description", "Descrierea în Google", { help: "Ideal sub 160 de caractere." }),
  image("image", "Fotografia la distribuire", { help: "Apare când cineva trimite linkul pe WhatsApp sau Facebook." }),
  toggle("noindex", "Ascunde pagina de Google"),
];
export const infoFields = (kind: string) => (kind === "tour" ? tourFields : kind === "article" ? articleFields : pageFields);

export const backgrounds = [
  { value: "", label: "Crem", color: "var(--paper)" },
  { value: "white", label: "Alb", color: "#fffdf8" },
  { value: "sand", label: "Nisip", color: "var(--paper-dark)" },
  { value: "ink", label: "Închis", color: "var(--ink)" },
  { value: "red", label: "Roșu", color: "var(--red)" },
];
export const spaces = [{ value: "", label: "Normal" }, { value: "small", label: "Mic" }, { value: "none", label: "Fără" }];

/** Elemente noi din liste primesc limbile și câmpurile complete. */
export function createBlock(type: string): Block {
  const def = blockDef(type)!;
  return { id: newId(), type, props: structuredClone({ ...emptyProps(def.fields), ...def.start }), style: structuredClone(def.startStyle ?? {}) };
}
export function searchText(fields: Field[], props: Props): string {
  const first = fields.find((f) => isTranslated(f) && (f.name === "title" || f.name === "body" || f.name === "caption"));
  return first ? String((props[first.name] as L)?.ro ?? "").replace(/<[^>]+>/g, " ").trim() : "";
}
