import type { AreaId } from "@/data/networks";

export interface PopularRoute {
  routeId: string;
  area: AreaId;
  from: string;
  to: string;
  image: string;
  imageAlt: string;
  label: string;
}

export const popularRoutes: PopularRoute[] = [
  {
    routeId: "T2",
    area: "tema",
    from: "Tema Harbour",
    to: "Community 1",
    image: "/routes/tema-port.jpg",
    imageAlt: "Ships and cranes at Tema port",
    label: "Tema",
  },
  {
    routeId: "M1",
    area: "madina",
    from: "Madina",
    to: "Adenta Barrier",
    image: "/routes/madina-taxi-rank.jpg",
    imageAlt: "Taxis and shoppers at the Madina taxi rank",
    label: "Madina",
  },
  {
    routeId: "L1",
    area: "legon",
    from: "Legon Main Gate",
    to: "37 Station",
    image: "/routes/university-of-ghana.jpg",
    imageAlt: "Main entrance to the University of Ghana, Legon",
    label: "Legon",
  },
  {
    routeId: "K1",
    area: "kasoa",
    from: "Kasoa New Market",
    to: "Amanfro",
    image: "/routes/kasoa-station.jpg",
    imageAlt: "Kasoa station on a clear morning",
    label: "Kasoa",
  },
  {
    routeId: "T1",
    area: "tema",
    from: "Community 12",
    to: "Community 1",
    image: "/routes/community-1-market.jpg",
    imageAlt: "Stalls and umbrellas outside Tema Community 1 Market",
    label: "Tema",
  },
];

export const photoCredits = [
  { title: "Tema port", author: "JulianGrayscales", href: "https://commons.wikimedia.org/wiki/File:Tema_port.jpg" },
  { title: "Madina Ghana taxi rank", author: "Masssly", href: "https://commons.wikimedia.org/wiki/File:Madina_ghana_taxi_rank.jpg" },
  {
    title: "Main entrance to University of Ghana",
    author: "Forgive Kwashie Agboada",
    href: "https://commons.wikimedia.org/wiki/File:Main_entrance_to_University_of_Ghana.jpg",
  },
  { title: "Kasoa station", author: "Baah Thomas", href: "https://commons.wikimedia.org/wiki/File:Kasoa_station.jpg" },
];

export interface Article {
  slug: string;
  /** Short call to action on the homepage card. */
  cta?: string;
  tag: string;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  readMinutes: number;
  body: { heading?: string; text: string }[];
}

export const articles: Article[] = [
  {
    slug: "keep-your-trip-handy-offline",
    tag: "What's new",
    title: "Keep your trip handy offline",
    summary: "Save your QR ticket before you leave home, so a weak signal at the stop never slows you down.",
    image: "/stories/rider-phone.jpg",
    imageAlt: "A smiling rider checks her phone beside an MMT Go bus",
    readMinutes: 3,
    body: [
      { text: "Network coverage can dip at busy stations and on the edge of town. Your MMT Go ticket is a QR code, so once it is on your phone you can board without any data at all." },
      { heading: "Save it in two taps", text: "After booking, choose Download ticket. The image lands in your photos or downloads folder. You can also open My Trips at any time: tickets are stored on your device." },
      { heading: "Board with confidence", text: "Turn your screen brightness up and hold the code flat for the driver's scanner. If your phone battery is low, a printed copy works just as well." },
      { heading: "Changed plans?", text: "Open My Trips to view or cancel a booking. Cancelled tickets stop scanning straight away." },
    ],
  },
  {
    slug: "two-day-weekend-deal",
    tag: "Weekend deal",
    cta: "See the deal",
    title: "Two-day weekend deal",
    summary: "Ride as often as you like on Saturday and Sunday for one price. Made for beach days, family visits and market runs.",
    image: "/stories/cape-coast.jpg",
    imageAlt: "Fishing canoes pulled up on a palm-lined Ghanaian beach",
    readMinutes: 2,
    body: [
      { text: "Weekends are for family, the beach and the big markets, not for counting fares. The two-day deal covers unlimited rides in one service area from the first bus on Saturday to the last bus on Sunday." },
      { heading: "How it works", text: "Choose your area and buy the deal in the app. You get one QR code for both days. Show it at the door every time you board. There's no need to book each ride." },
      { heading: "Where it takes you", text: "In Tema, go from Community 1 Market to Sakumono beach and back. In Accra, ride from Circle to Accra Central for the weekend crowds. In Kasoa, head to Akweley and Nyanyano for Sunday visits." },
      { heading: "Coming soon", text: "The two-day deal is coming soon. Prices will be announced before launch." },
    ],
  },
  {
    slug: "market-day-in-community-1",
    tag: "Local guide",
    title: "Market day in Community 1",
    summary: "When to ride, where to stand and which line gets you home with your shopping.",
    image: "/hero/community-1-market.jpg",
    imageAlt: "Shoppers and umbrellas outside Tema Community 1 Market",
    readMinutes: 4,
    body: [
      { text: "Tema Community 1 Market is busiest on Saturdays. Three MMT Go lines meet at the Community 1 roundabout, so getting there is easy. Getting home with full bags takes a little planning." },
      { heading: "Go early, or after ten", text: "Buses before 7:30 am and after 10 am are the quietest, and fares stay the same all day. Track your bus on the map so you only step out when it's two minutes away." },
      { heading: "Three lines, one stop", text: "T1 loops through Communities 12, 8 and 7. T2 runs along the coast road between Tema Harbour, Kpone and Michel Camp. T3 links Community 2 with Sakumono. All three share the Community 1 stop." },
      { heading: "Travelling with shopping", text: "Book a seat for each rider, and keep bags on your lap or under the seat so the aisle stays clear. For big loads, ride the T2. It has the most frequent buses back to Tema Harbour." },
    ],
  },
  {
    slug: "making-your-daily-commute-easier",
    tag: "Commuter tips",
    title: "Making your daily commute easier",
    summary: "Small habits that take the stress out of rush hour, from the first bus to the ride home.",
    image: "/stories/bus-coast.jpg",
    imageAlt: "An MMT Go bus on a coastal road",
    readMinutes: 3,
    body: [
      { text: "Peak hours on weekdays run from 6:30 to 9:00 in the morning and 4:30 to 7:00 in the evening. Seats sell faster then, so book the night before." },
      { heading: "Book the same bus every day", text: "Pick a departure you can make comfortably and stick to it. Regular riders get to know the driver and the stop, and so does your morning." },
      { heading: "Check the bus before you leave", text: "Track your bus from My Trips. Leave the house when the ETA matches your walk to the stop." },
    ],
  },
  {
    slug: "how-to-track-your-bus",
    tag: "How to",
    title: "How to track your bus",
    summary: "Follow your bus on the map, see how many stops are left and know exactly when to walk out.",
    image: "/stories/bus-angle.jpg",
    imageAlt: "An orange and white MMT Go bus",
    readMinutes: 2,
    body: [
      { text: "Every MMT Go booking comes with live tracking. Open My Trips and choose Track bus, or tap the map on the home page." },
      { heading: "Read the map", text: "The orange marker is your bus. The navy dot is your stop. The card in the corner shows the minutes to your stop, how many stops are left and the next stop." },
      { heading: "Change your stop", text: "Tap any stop on the line to see when the bus will reach it. Pinch or use the plus and minus buttons to zoom." },
      { heading: "Go full screen", text: "Use the expand button in the corner for a bigger map while you wait." },
    ],
  },
];

/** Help centre questions. Layout from Figma (9:317); questions rewritten around real commuter tasks. */
export const faqs = [
  {
    q: "How do I book a ride?",
    a: "Choose your area, then your pickup and drop-off stops. Only stops on the same line are shown, so every trip is a direct ride. Pick a date and the number of riders, tap Find Bus, choose a departure and pay. Your QR ticket appears straight away.",
  },
  {
    q: "Which payment methods can I use?",
    a: "MTN Mobile Money, Telecel Cash, AT Money or a bank card. You approve mobile money payments on your phone, and fares are always shown in Ghana cedis before you pay.",
  },
  {
    q: "Do I need data or a printed ticket to board?",
    a: "No. Your QR ticket is saved in My Trips and works offline. Download it as an image for extra peace of mind, turn your screen brightness up and show it to the driver when you board.",
  },
  {
    q: "Where can I find my booking?",
    a: "Open My Trips from the top of any page. Bookings are kept on the device and browser you booked with, so clearing your browser data removes them.",
  },
  {
    q: "How do I change or cancel a trip?",
    a: "Open My Trips, choose the booking and tap Cancel, then book the new departure you want. A cancelled ticket stops scanning straight away.",
  },
  {
    q: "How accurate is live tracking?",
    a: "The map shows where your bus is along its line and counts down the minutes to your stop. Traffic can change the time, so leave when your bus is two or three minutes away.",
  },
  {
    q: "What if my camera won\u2019t open when I scan a ticket?",
    a: "Allow camera access in your browser settings, or choose Upload QR image in My Trips and pick a saved ticket or a clear screenshot. Images are checked on your device and never uploaded.",
  },
  {
    q: "Is this a real service?",
    a: "Not yet. MMT Go is a prototype: routes, times and fares are examples, payments are simulated and no seat is reserved. Nothing you enter leaves your browser.",
  },
];
