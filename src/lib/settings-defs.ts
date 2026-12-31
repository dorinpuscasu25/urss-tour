import { area, image, link, list, text, toggle, type Field } from "@/blocks/fields";

export type SettingsGroup = { key: string; label: string; description: string; icon: string; fields: Field[] };
const code = (name: string, label: string, pattern: string, placeholder: string, help: string): Field => text(name, label, { plain: true, pattern, placeholder, help });
const color = (name: string, label: string): Field => ({ name, label, type: "color" });

export const settingsGroups: SettingsGroup[] = [
  { key: "header", label: "Meniu și antet", description: "Logo-ul, meniul de sus și butonul din dreapta.", icon: "PanelTop", fields: [
    image("logo", "Logo", { help: "Dacă nu alegi un logo, apare semnul cu inițiale." }),
    text("mark", "Inițiale în semn", { plain: true }), text("name", "Numele site-ului", { plain: true }), text("tagline", "Textul de sub nume"),
    list("links", "Meniu", "label", [text("label", "Text"), link("url", "Unde duce")], { add: "Adaugă în meniu" }),
    text("button", "Buton: text"), link("url", "Buton: unde duce")] },
  { key: "footer", label: "Subsol", description: "Partea de jos a fiecărei pagini.", icon: "PanelBottom", fields: [
    toggle("newsletter", "Arată abonarea la newsletter"), text("newsletterKicker", "Newsletter: text mic"), area("newsletterTitle", "Newsletter: titlu"),
    text("newsletterPlaceholder", "Newsletter: text în câmp", { plain: true }), text("newsletterSuccess", "Newsletter: mesaj după abonare"),
    area("about", "Descriere sub logo"),
    list("columns", "Coloane cu linkuri", "title", [text("title", "Titlu"), list("links", "Linkuri", "label", [text("label", "Text"), link("url", "Unde duce")], { add: "Adaugă link" })], { add: "Adaugă coloană" }),
    text("bottom1", "Jos, stânga", { help: "{an} se înlocuiește cu anul curent." }), text("bottom2", "Jos, mijloc"), text("bottom3", "Jos, dreapta")] },
  { key: "form", label: "Formular", description: "Textele din formularul de rezervare și contact.", icon: "ClipboardList", fields: [
    text("name", "Nume: etichetă"), text("namePlaceholder", "Nume: exemplu"), text("email", "Email: etichetă"), text("emailPlaceholder", "Email: exemplu"),
    text("phone", "Telefon: etichetă"), text("phonePlaceholder", "Telefon: exemplu"), text("date", "Data: etichetă"),
    text("tour", "Alegerea turului: etichetă"), text("tourUnknown", "Alegerea turului: „nu știu încă”"),
    text("guests", "Persoane: etichetă"), list("guestOptions", "Persoane: variante", "label", [text("label", "Text")]),
    text("language", "Limba turului: etichetă"), list("languageOptions", "Limba turului: variante", "label", [text("label", "Text", { plain: true })]),
    text("message", "Mesaj: etichetă"), text("messageTour", "Mesaj: etichetă pe pagina turului"), text("messagePlaceholder", "Mesaj: exemplu"),
    area("consent", "Acordul pentru date personale"), area("note", "Notă sub formular"),
    text("submit", "Butonul de trimitere"), text("submitTour", "Butonul pe pagina turului"), text("sending", "În timpul trimiterii"), text("error", "Mesaj de eroare")] },
  { key: "texts", label: "Texte mici", description: "Etichete care se repetă pe carduri și pe paginile tururilor.", icon: "TextCursorInput", fields: [
    text("from", "Înainte de preț"), text("reserve", "Buton pe cardul turului"), text("all", "Filtru: toate"), text("tours", "Link înapoi la tururi"), text("articles", "Link înapoi la jurnal"),
    text("duration", "Durată"), text("group", "Grup"), text("start", "Punct de pornire"), text("priceFrom", "Preț"), text("subnavButton", "Buton în meniul turului"),
    text("reviews", "Recenzii"), text("photos", "Fotografii"), text("itinerary", "Itinerar"),
    text("previous", "Înapoi"), text("next", "Înainte"), text("close", "Închide"), text("openMenu", "Deschide meniul"), text("language", "Limba")] },
  { key: "categories", label: "Categorii de tururi", description: "Filtrele din catalogul de tururi.", icon: "Tags", fields: [
    list("items", "Categorii", "label", [text("label", "Nume")], { add: "Adaugă categorie" })] },
  { key: "marketing", label: "Marketing și trackere", description: "Lipești codul, iar site-ul îl pune singur pe toate paginile. Fiecare pornește doar după ce vizitatorul își dă acordul în bannerul de cookies.", icon: "ChartNoAxesCombined", fields: [
    code("gtm", "Google Tag Manager", "\\bGTM-[A-Z0-9]{4,}\\b", "GTM-XXXXXXX", "Dacă îl folosești, pune în el restul codurilor și lasă celelalte câmpuri goale, ca vizitele să nu fie numărate de două ori. Etichetele care nu sunt de la Google au nevoie, în Tag Manager, de verificarea acordului."),
    code("ga4", "Google Analytics 4", "\\bG-[A-Z0-9]{6,}\\b", "G-XXXXXXXXXX", "Analytics → Administrare → Fluxuri de date → ID de măsurare."),
    code("googleAds", "Google Ads", "\\bAW-\\d{6,}(\\/[\\w-]+)?", "AW-123456789/AbCdEfGh", "Cu partea de după „/” (eticheta conversiei), fiecare cerere de rezervare se numără drept conversie."),
    code("meta", "Meta Pixel (Facebook și Instagram)", "\\b\\d{14,17}\\b", "123456789012345", "Events Manager → Surse de date → ID-ul pixelului."),
    code("tiktok", "TikTok Pixel", "\\b[A-Z0-9]{18,24}\\b", "C1A2B3C4D5E6F7G8H9J0", "TikTok Ads → Events → ID-ul pixelului."),
    code("clarity", "Microsoft Clarity", "\\b[a-z0-9]{8,12}\\b", "abcd1234ef", "Clarity → Settings → Overview → Project ID.")] },
  { key: "cookies", label: "Banner cookies", description: "Textele din bannerul de acord. Îl vede fiecare vizitator nou și îl poate redeschide din subsol.", icon: "Cookie", fields: [
    text("title", "Titlu"), area("text", "Text"), text("policy", "Link spre politică: text"), link("policyUrl", "Link spre politică: unde duce"),
    text("reject", "Butonul de refuz"), text("accept", "Butonul de acceptare"), text("choose", "Linkul spre opțiuni"), text("save", "Butonul de salvare a alegerii"),
    text("necessary", "Necesare: nume"), area("necessaryText", "Necesare: explicație"), text("analytics", "Statistică: nume"), area("analyticsText", "Statistică: explicație"),
    text("marketing", "Marketing: nume"), area("marketingText", "Marketing: explicație"), text("external", "Hărți și video: nume"), area("externalText", "Hărți și video: explicație"),
    text("footer", "Linkul din subsol"), area("embedText", "În locul hărții sau al clipului, fără acord"), text("embedButton", "Butonul care arată harta sau clipul")] },
  { key: "general", label: "Google, limbi și culori", description: "Cum apare site-ul în căutări, limbile active și culorile.", icon: "Palette", fields: [
    text("title", "Titlul site-ului"), text("suffix", "Text după titlul fiecărei pagini", { plain: true }), area("description", "Descrierea site-ului"), image("image", "Fotografia la distribuire"),
    toggle("en", "Site-ul este disponibil în engleză"), toggle("ru", "Site-ul este disponibil în rusă"),
    color("red", "Culoarea principală"), color("ink", "Culoarea închisă"), color("paper", "Culoarea fundalului"), color("sand", "Fundalul al doilea")] },
];
export const reviewsGroup: SettingsGroup = { key: "reviews", label: "Recenzii", description: "Apar în blocul „Recenzii”, pe orice pagină îl pui.", icon: "Quote", fields: [
  list("items", "Recenzii", "author", [area("quote", "Citat"), area("text", "Text"), text("author", "Cine a scris", { plain: true }), text("location", "De unde este"), text("experience", "Turul")], { add: "Adaugă recenzie" })] };
export const allGroups = [...settingsGroups, reviewsGroup];
