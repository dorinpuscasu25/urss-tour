/** Adresa publică a site-ului, fără „/” la final. Pe server se poate schimba cu SITE_URL. */
export const siteUrl = () => (process.env.SITE_URL || (process.env.NODE_ENV === "production" ? "https://ussrtours.com" : "http://localhost:3000")).replace(/\/+$/, "");
