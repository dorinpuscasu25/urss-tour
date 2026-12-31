const formatter = new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Chisinau" });
export const when = (date: Date | string) => formatter.format(new Date(date));
