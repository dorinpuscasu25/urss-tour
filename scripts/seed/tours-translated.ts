import type { Tour } from "./tours-ro";

/** Traducerile urmează exact ordinea elementelor din tours-ro.ts. */
type Translation = Pick<Tour, "title" | "shortTitle" | "location" | "duration" | "group" | "label" | "summary" | "description" | "included" | "notIncluded"> & {
  highlights: [string, string][];
  route: [string, string, string][];
  itinerary?: [string, string, string[]][];
};
export const en: Translation[] = [
  {
    title: "Chișinău tour in a vintage car", shortTitle: "Retro Chișinău", location: "Chișinău", duration: "3 hours", group: "1–3 people", label: "Most popular",
    summary: "The capital seen through the windscreen of an authentic Soviet car, with a guide who knows its stories.",
    description: "A carefully built ride through monumental Chișinău and its lesser-known neighbourhoods. We get into a classic car, follow the traces of the Soviet city and put the buildings in context — no rigid lectures, with time for questions and photos.",
    highlights: [["Authentic vehicle", "A restored classic car prepared for the route, not just a prop."], ["Stories from the city", "Architecture, everyday life and local history explained clearly, with nuance."], ["Flexible route", "We adapt the stops to your pace and interests: photography, architecture or history."]],
    route: [["00:00", "Start in the historic centre", "We meet by the Triumphal Arch, get to know the car and set the pace."], ["00:35", "Monumental Chișinău", "Administrative buildings, mosaics and boulevards designed for a new city."], ["01:30", "Neighbourhoods and micro-districts", "We see how ideology turned into housing, public space and everyday life."], ["02:30", "Photo stop and wrap-up", "One last stop at a panoramic spot and tips for the rest of your stay."]],
    included: ["Vintage car with driver", "Local guide in Romanian or English", "Fuel and all stops", "Bottled water"],
    notIncluded: ["Meals and extra drinks", "Optional museum tickets", "Transfer from outside Chișinău"],
  },
  {
    title: "The secret bunker at Olișcani", shortTitle: "Olișcani bunker", location: "Olișcani", duration: "6 hours", group: "2–8 people", label: "Special access",
    summary: "A guided trip into an abandoned underground complex hidden in a forest in northern Moldova.",
    description: "We leave Chișinău for one of the most unusual sites in Moldova. We learn why the complex was built, how it was meant to work and why it was never finished. The visit is organised responsibly, with equipment and guidance.",
    highlights: [["Beyond mainstream tourism", "You reach a rare site, with context and clear safety rules."], ["Serious research", "We separate the facts, the local testimonies and the legends that grew around the bunker."], ["Small group", "The visit stays comfortable and everyone gets to talk with the guide."]],
    route: [["08:30", "Departure from Chișinău", "Private transfer north, with an introduction to the Cold War context."], ["10:30", "Arrival at Olișcani", "Safety briefing, gearing up and a short walk through the forest."], ["11:00", "Exploring the complex", "We walk through the accessible areas and reconstruct the planned function of each space."], ["13:00", "Return", "A snack break and back in Chișinău around 15:00."]],
    included: ["Return transport", "Specialist guide", "Torch and protective helmet", "Water and a local snack"],
    notIncluded: ["Lunch", "Waterproof clothing", "Personal travel insurance"],
  },
  {
    title: "Transnistria in a vintage car", shortTitle: "Retro Transnistria", location: "Tiraspol & Bender", duration: "1 day", group: "1–3 people", label: "Full experience",
    summary: "Tiraspol and Bender in a one-day trip, with a classic car, a local guide and plenty of context.",
    description: "A day designed to help you understand the region beyond its visible symbols. We visit Tiraspol and Bender, talk about history, identity and everyday life, and leave time for a local meal and for simply looking around.",
    highlights: [["Two cities in one day", "A balanced route between landmarks, local life and free time."], ["Context without sensationalism", "You get clear explanations about the region's situation and its recent history."], ["Classic car", "The road is part of the story and the group stays flexible."]],
    route: [["08:00", "Chișinău → Bender", "We set off early and explain the formalities before entering the region."], ["10:00", "Bender Fortress", "Guided visit and context on the strategic role of the place."], ["12:00", "Tiraspol", "The central boulevard, monuments, the market and a meal at a local place we picked."], ["17:00", "The road to Chișinău", "Return with a short stop, depending on time and interests."]],
    included: ["Private transport in a vintage car", "Local guide", "Help with formalities", "Water"],
    notIncluded: ["Lunch", "Entrance tickets", "Personal expenses"],
  },
  {
    title: "Moldovan-style airport welcome", shortTitle: "Retro welcome", location: "Chișinău Airport", duration: "1.5 hours", group: "1–3 people", label: "Memorable gift",
    summary: "A welcome with bread and salt, a vintage car and a transfer to the city that becomes the first story of the trip.",
    description: "We turn arrival into a memorable moment. We wait for you at the terminal with your name, bread and salt, help with the luggage and take a short orientation tour before the hotel.",
    highlights: [["Personal welcome", "A sign with the guest's name and timing based on the actual flight arrival."], ["Local tradition", "Bread, salt and a short explanation of the welcome custom."], ["A transfer with a story", "Chișinău's first landmarks appear naturally on the way to your accommodation."]],
    route: [["Arrival", "Meeting at the terminal", "We track the flight and wait at the baggage exit."], ["+15 min", "Welcome ritual", "Bread and salt, photos and an introduction to the car."], ["+30 min", "Scenic transfer", "We enter the city along a route with its first landmarks and useful tips."], ["+75 min", "Arrival at the hotel", "We help with the luggage and make sure check-in goes smoothly."]],
    included: ["Flight tracking", "Personalised welcome", "Bread and salt", "Transfer within Chișinău"],
    notIncluded: ["Transfer outside the city", "Waiting time over 90 minutes", "Alcoholic drinks"],
  },
  {
    title: "Moldova by back roads", shortTitle: "Retro Moldova", location: "Orhei & Cricova", duration: "2 days", group: "2–6 people", label: "New",
    summary: "Villages, wineries, brutalism and landscapes — two days of slow exploration, far from the standard route.",
    description: "A compact circuit for those who want to see Moldova beyond the capital. We alternate back roads, local stories and photogenic stops with food and a night in a family guesthouse.",
    highlights: [["Road trip pace", "No rushing between sights; there is room for spontaneous stops and conversations."], ["Local hosts", "We eat and sleep in small places, chosen for character and hospitality."], ["Moldova in contrast", "We bring together the rural landscape, Soviet heritage and wine culture."]],
    route: [],
    itinerary: [["Day 1", "Chișinău → Orhei", ["Departure from Chișinău and architecture stops", "Back roads and villages", "Local lunch and photo stops", "Arrival at the guesthouse", "Seasonal dinner and stories with the hosts", "Overnight at the guesthouse"]], ["Day 2", "The wine road", ["Breakfast at the guesthouse", "Winery visit and tasting", "Photo stops along the way", "Return to Chișinău around 18:00", "Drop-off in the centre or transfer to the hotel"]]],
    included: ["Transport for the whole route", "Accompanying guide", "One night at a guesthouse", "Breakfast and one tasting"],
    notIncluded: ["Lunches and dinner", "Single room supplement", "Travel insurance"],
  },
];
export const ru: Translation[] = [
  {
    title: "Тур по Кишинёву на ретроавтомобиле", shortTitle: "Ретро-Кишинёв", location: "Кишинёв", duration: "3 часа", group: "1–3 человека", label: "Самый популярный",
    summary: "Столица через лобовое стекло настоящего советского автомобиля, вместе с гидом, который знает её истории.",
    description: "Продуманная поездка по монументальному Кишинёву и его менее известным районам. Садимся в старинный автомобиль, идём по следам советского города и рассказываем о зданиях в контексте — без сухих лекций, со временем на вопросы и фотографии.",
    highlights: [["Подлинный автомобиль", "Отреставрированная и подготовленная к маршруту машина, а не просто реквизит."], ["Истории города", "Архитектура, повседневная жизнь и местная история — понятно и с нюансами."], ["Гибкий маршрут", "Подстраиваем остановки под ваш ритм и интересы: фото, архитектура или история."]],
    route: [["00:00", "Старт в историческом центре", "Встречаемся у Триумфальной арки, знакомимся с машиной и выбираем темп."], ["00:35", "Монументальный Кишинёв", "Административные здания, мозаики и бульвары, задуманные для нового города."], ["01:30", "Районы и микрорайоны", "Смотрим, как идеология воплотилась в жилье, общественных пространствах и быте."], ["02:30", "Фотоостановка и итоги", "Последняя остановка в панорамном месте и советы на остаток поездки."]],
    included: ["Ретроавтомобиль с водителем", "Местный гид на румынском или английском", "Топливо и все остановки", "Бутилированная вода"],
    notIncluded: ["Еда и дополнительные напитки", "Билеты в музеи по желанию", "Трансфер из-за пределов Кишинёва"],
  },
  {
    title: "Секретный бункер в Олишканах", shortTitle: "Бункер Олишканы", location: "Олишканы", duration: "6 часов", group: "2–8 человек", label: "Особый доступ",
    summary: "Экскурсия с гидом в заброшенный подземный комплекс, спрятанный в лесу на севере Молдовы.",
    description: "Едем из Кишинёва к одному из самых необычных объектов Молдовы. Узнаём, зачем построили комплекс, как он должен был работать и почему остался недостроенным. Визит организован ответственно, со снаряжением и сопровождением.",
    highlights: [["Место вне обычного туризма", "Вы попадёте на редкий объект — с контекстом и чёткими правилами безопасности."], ["Серьёзное исследование", "Отделяем факты от местных свидетельств и легенд, возникших вокруг бункера."], ["Небольшая группа", "Визит проходит комфортно, и каждый может поговорить с гидом."]],
    route: [["08:30", "Выезд из Кишинёва", "Частный трансфер на север с введением в контекст холодной войны."], ["10:30", "Прибытие в Олишканы", "Инструктаж по безопасности, экипировка и короткая прогулка по лесу."], ["11:00", "Осмотр комплекса", "Проходим доступные зоны и восстанавливаем задуманное назначение помещений."], ["13:00", "Возвращение", "Перерыв на перекус и возвращение в Кишинёв около 15:00."]],
    included: ["Транспорт туда и обратно", "Профильный гид", "Фонарь и защитная каска", "Вода и местный перекус"],
    notIncluded: ["Обед", "Непромокаемая одежда", "Личная туристическая страховка"],
  },
  {
    title: "Приднестровье на ретроавтомобиле", shortTitle: "Ретро-Приднестровье", location: "Тирасполь и Бендеры", duration: "1 день", group: "1–3 человека", label: "Полное погружение",
    summary: "Тирасполь и Бендеры за один день: классический автомобиль, местный гид и много контекста.",
    description: "День, который помогает понять регион за пределами видимых символов. Посещаем Тирасполь и Бендеры, говорим об истории, идентичности и повседневной жизни, оставляем время на местный обед и наблюдения.",
    highlights: [["Два города за день", "Сбалансированный маршрут между достопримечательностями, местной жизнью и свободным временем."], ["Контекст без сенсаций", "Понятно объясняем ситуацию в регионе и его недавнюю историю."], ["Классический автомобиль", "Дорога — часть истории, а группа остаётся гибкой."]],
    route: [["08:00", "Кишинёв → Бендеры", "Выезжаем рано и объясняем формальности перед въездом в регион."], ["10:00", "Бендерская крепость", "Экскурсия и рассказ о стратегической роли этого места."], ["12:00", "Тирасполь", "Центральный бульвар, памятники, рынок и обед в выбранном нами местном заведении."], ["17:00", "Дорога в Кишинёв", "Возвращение с короткой остановкой — в зависимости от времени и интересов."]],
    included: ["Частный транспорт на ретроавтомобиле", "Местный гид", "Помощь с формальностями", "Вода"],
    notIncluded: ["Обед", "Входные билеты", "Личные расходы"],
  },
  {
    title: "Встреча в аэропорту по-молдавски", shortTitle: "Ретро-встреча", location: "Аэропорт Кишинёва", duration: "1,5 часа", group: "1–3 человека", label: "Памятный подарок",
    summary: "Встреча хлебом-солью, ретроавтомобиль и трансфер в город, который становится первой историей путешествия.",
    description: "Превращаем прибытие в памятный момент. Встречаем вас у терминала с табличкой, хлебом и солью, помогаем с багажом и устраиваем короткий обзорный тур перед отелем.",
    highlights: [["Персональная встреча", "Табличка с именем гостя и координация по фактическому времени рейса."], ["Местная традиция", "Хлеб, соль и короткий рассказ об обычае гостеприимства."], ["Трансфер с историей", "Первые достопримечательности Кишинёва появляются прямо по дороге к жилью."]],
    route: [["Прилёт", "Встреча в терминале", "Следим за рейсом и ждём у выхода из зоны багажа."], ["+15 мин", "Ритуал приветствия", "Хлеб-соль, фотографии и знакомство с машиной."], ["+30 мин", "Панорамный трансфер", "Въезжаем в город по маршруту с первыми достопримечательностями и полезными советами."], ["+75 мин", "Прибытие в отель", "Помогаем с багажом и следим, чтобы заселение прошло хорошо."]],
    included: ["Отслеживание рейса", "Персональная встреча", "Хлеб и соль", "Трансфер по Кишинёву"],
    notIncluded: ["Трансфер за пределы города", "Ожидание более 90 минут", "Алкогольные напитки"],
  },
  {
    title: "Молдова по просёлочным дорогам", shortTitle: "Ретро-Молдова", location: "Оргеев и Криково", duration: "2 дня", group: "2–6 человек", label: "Новинка",
    summary: "Сёла, винодельни, брутализм и пейзажи — два дня неспешного путешествия вдали от стандартного маршрута.",
    description: "Компактный маршрут для тех, кто хочет увидеть Молдову за пределами столицы. Чередуем просёлочные дороги, местные истории и фотогеничные остановки с гастрономией и ночёвкой в семейном пансионе.",
    highlights: [["Ритм дорожного путешествия", "Без спешки между объектами: есть место для спонтанных остановок и разговоров."], ["Местные хозяева", "Едим и ночуем в небольших местах, выбранных за характер и гостеприимство."], ["Молдова в контрастах", "Соединяем сельский пейзаж, советское наследие и винную культуру."]],
    route: [],
    itinerary: [["День 1", "Кишинёв → Оргеев", ["Выезд из Кишинёва и архитектурные остановки", "Просёлочные дороги и сёла", "Местный обед и остановки для фотографий", "Прибытие в пансион", "Сезонный ужин и истории с хозяевами", "Ночёвка в пансионе"]], ["День 2", "Винная дорога", ["Завтрак в пансионе", "Посещение винодельни и дегустация", "Фотоостановки по маршруту", "Возвращение в Кишинёв около 18:00", "Прибытие в центр или трансфер в отель"]]],
    included: ["Транспорт на всём маршруте", "Сопровождающий гид", "Одна ночь в пансионе", "Завтрак и одна дегустация"],
    notIncluded: ["Обеды и ужин", "Доплата за одноместный номер", "Туристическая страховка"],
  },
];
