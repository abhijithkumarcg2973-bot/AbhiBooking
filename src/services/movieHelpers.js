export const BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

export const CITIES = [
  "All Cities",
  "Kochi",
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Chennai",
  "Hyderabad",
];

export const SEAT_ROWS = [
  { row: "A", tier: "Classic", extra: 0 },
  { row: "B", tier: "Classic", extra: 0 },
  { row: "C", tier: "Executive", extra: 100 },
  { row: "D", tier: "Executive", extra: 100 },
  { row: "E", tier: "Executive", extra: 100 },
  { row: "F", tier: "VIP Recliner", extra: 250 },
];

export const SEAT_COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const SNACK_COMBOS = [
  { id: "none", label: "No Snacks", price: 0 },
  { id: "popcorn-cola", label: "Caramel Popcorn + Cola Combo", price: 240 },
  { id: "nachos-duo", label: "Loaded Nachos + 2 Cold Drinks", price: 360 },
  { id: "couple-tub", label: "Jumbo Tub + Cheese Fries + 2 Drinks", price: 480 },
];

/**
 * Compute tier label and INR price for a seat row relative to a movie's basePrice.
 */
export function getSeatDetails(rowLetter, basePrice = 180) {
  const rowConfig = SEAT_ROWS.find((r) => r.row === rowLetter);
  const tier = rowConfig ? rowConfig.tier : "Classic";
  const price = Number(basePrice) + (rowConfig ? rowConfig.extra : 0);
  return { tier, price };
}

/**
 * Generate the next 4 selectable show dates formatted consistently.
 */
export function getUpcomingDates() {
  const dates = [];
  const base = new Date();
  for (let i = 0; i < 4; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().split("T")[0];
    const dayLabel =
      i === 0
        ? "Today"
        : i === 1
          ? "Tomorrow"
          : d.toLocaleDateString("en-IN", { weekday: "short" });
    const dateLabel = d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
    dates.push({ iso, dayLabel, dateLabel });
  }
  return dates;
}

/**
 * Format an ISO release date like "2026-11-20" into "20 Nov 2026".
 */
export function formatReleaseDate(isoDate) {
  if (!isoDate) return "TBA";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format numeric amount as Indian Rupees.
 */
export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

/**
 * Build consistent key for looking up bookedSeats in db.json.
 */
export function buildShowKey(location, theater, showtime) {
  return `${location}|${theater}|${showtime}`;
}

/**
 * Generate a unique AbhiBook ticket reference code.
 */
export function generateBookingCode() {
  return `ABH-${Math.floor(100000 + Math.random() * 900000)}`;
}

/**
 * Fallback SVG data URI if an external poster URL fails to load.
 */
export function getFallbackPoster(title = "AbhiBook") {
  const safeTitle = String(title).replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="580" viewBox="0 0 400 580">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#881337"/>
      </linearGradient>
    </defs>
    <rect width="400" height="580" fill="url(#g)"/>
    <circle cx="200" cy="220" r="64" fill="rgba(255,255,255,0.08)"/>
    <polygon points="184,192 184,248 232,220" fill="#fb7185"/>
    <text x="200" y="340" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="bold">${safeTitle.slice(0, 22)}</text>
    <text x="200" y="376" text-anchor="middle" fill="#fda4af" font-family="sans-serif" font-size="14">AbhiBook Cinema</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
