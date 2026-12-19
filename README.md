# MMT Go

A bus booking and live tracking web app for everyday commuters across Ghana, starting with Tema, Accra, Madina, Adenta, Legon and Kasoa.

Riders can choose a service area, pick two stops on the same line, compare departures and fares in Ghana cedis, book, get a QR ticket, track their bus and manage trips. **This is a prototype.** Payments and GPS tracking are simulated, and bookings are stored in the browser.

## Features

- **Booking widget.** Pick a service area and a valid From and To pair. Only stops on the same line are offered, and you can swap direction, set the date and choose up to 6 riders.
- **Booking journey.** Results (departure, arrival, duration, fare, seats left, line) → passenger details (validated) → review and simulated payment (MTN MoMo, Telecel Cash, AT Money, bank card) → confirmation with a booking reference and QR ticket.
- **My Trips.** Upcoming, past and cancelled trips. You can view and download tickets, track the bus or cancel.
- **Interactive tracking map.** Built with Leaflet on a schematic design space and drawn from the MMT Go route diagrams. It supports pan, scroll and pinch zoom, clickable stops, a moving bus that follows the real line geometry, a live ETA with stops left and the next stop, and full screen. A booking is tracked on its own line.
- **Digital tickets.** Scan with the camera or upload a QR image (jsQR). Tickets are checked against bookings on the device. There's a working sample ticket and PNG ticket downloads.
- **Homepage** (follows Figma page 5:475). Dropdown header, hero slideshow with the booking tabs and bar, popular routes carousel, a grey band holding the app banner (live phone map), tracking map and Travel Tips bento grid, How MMT Go works with the bus photo, FAQ and a dark footer. The ticket scanner lives at /scan/ and in My Trips.

## Tech

Next.js 16 (App Router, static export) · Montserrat · TypeScript · Tailwind CSS v4 · Motion · Lucide · Leaflet · qrcode · jsQR

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

### Production build

```bash
npm run build
```

The static site is written to `out/`. To serve it from a sub-path (for example GitHub Pages at `/mmt-go`), set the base path when building:

```bash
NEXT_PUBLIC_BASE_PATH=/mmt-go npm run build
```

### Deployment (Vercel)

Import the GitHub repository at https://vercel.com/new and keep the defaults (framework: Next.js). Every push to `main` deploys automatically. `vercel.json` turns off builds for the `gh-pages` branch. No environment variables are needed: without `NEXT_PUBLIC_BASE_PATH` the site is served from the domain root.

### Deployment (GitHub Pages)

```bash
npm run deploy
```

This builds with the repository name as the base path and pushes `out/` to the `gh-pages` branch, which GitHub Pages serves.

To deploy automatically on every push instead, copy `docs/github-pages-workflow.yml` to `.github/workflows/deploy.yml` and set Pages to "GitHub Actions". Pushing workflow files from the GitHub CLI requires the `workflow` scope (`gh auth refresh -s workflow`).

## Project structure

```
src/
  app/                    Routes: /, /book, /trips, /track, /routes, /tips/[slug], /privacy, /terms
  components/
    home/                 Homepage sections
    booking/              BookingWidget (search form) and BookingFlow (results → confirmation)
    map/                  TrackingMap (Leaflet), PhoneMap (SVG), generated road background
    tickets/              QR rendering, scanner, ticket verification
    trips/                My Trips, ticket dialog, tracking page
    ui/ layout/           Buttons, dialog, toast, listbox, header, footer
  data/
    networks.ts           Stops (with map coordinates), lines and service areas
    content.ts            Popular routes, articles, FAQs, photo credits
  lib/
    routes.ts             Route graph helpers: valid stop pairs, fares, ride times
    journey.ts            Timetable and search (simulated), date and currency formatting
    bookings.ts           Booking store (localStorage)
    ticket.ts             QR payload, ticket image download
  services/tracking/      Tracking provider interface, simulated GPS, ETA maths
```

UI components never import mock data directly for behaviour; they go through `lib/` and `services/`, which are the seams for a real backend.

## Replacing simulated services with real APIs

| Concern | Prototype | Replace with |
| --- | --- | --- |
| Stops and lines | `src/data/networks.ts` (schematic x/y) | Routes API or GTFS feed. Keep the `RouteDef` shape and add lat/lng. |
| Timetable and seats | `departuresFor()` in `src/lib/journey.ts` | `GET /departures?route&from&to&date` returning `Departure[]` |
| Bookings | `src/lib/bookings.ts` (localStorage) | Booking API. Keep `useBookings`, `saveBooking` and `cancelBooking` as the interface, backed by fetch and a cache such as SWR or React Query. |
| Payments | `Review` step in `BookingFlow.tsx` waits 1.7 s | A payment provider's hosted checkout or mobile money collection API. Confirm on the server and only then create the booking. Never collect PINs or card numbers in this app. |
| Tickets | `encodeTicket()` builds an unsigned `MMTGO1\|…` string | A server-signed token (for example a JWT or HMAC) issued by the booking API |
| Ticket validation | `verifyScan()` checks local bookings | `POST /tickets/verify` |
| GPS tracking | `SimulatedTracking` in `src/services/tracking/simulated.ts` | A class implementing `TrackingProvider` (below) |

### Live tracking

Components only use the `TrackingProvider` interface (`src/services/tracking/types.ts`):

```ts
interface TrackingProvider {
  getVehicle(routeId: string): VehicleState;      // latest reading
  subscribe(routeId: string, cb: (v: VehicleState) => void): () => void;
}
```

A live provider would:

1. Open a WebSocket or SSE stream (or poll) for vehicle positions on a route.
2. Convert each GPS fix to progress along the line with `projectOnto(route.line, point)` from `src/lib/geometry.ts`. If you move the map to real coordinates, convert lat/lng to the map projection first.
3. Emit `{ routeId, vehicleId, distance, direction, updatedAt }`.

Then change one line in `src/services/tracking/index.ts`:

```ts
export const tracking: TrackingProvider = new LiveTracking(/* endpoint */);
```

ETAs (`arrivalAt()` in `eta.ts`) currently use distance and the line's average running time. A real feed would use measured speeds or an ETA field from the vehicle API.

To use a real basemap instead of the schematic, switch the Leaflet map from `CRS.Simple` to the default projection, add a tile layer and store stop coordinates as lat/lng.

## Credits

Route photography from Wikimedia Commons under CC BY-SA 4.0: Tema port (JulianGrayscales), Madina taxi rank (Masssly), University of Ghana entrance (Forgive Kwashie Agboada), Kasoa station (Baah Thomas). The other imagery and the MMT GO logo were supplied with the design brief.
