import { fetchMovieByID } from "../../utils/fetchMovie.js";
const { moment, rupiah } = await new Promise((resolve, reject) => {
  require(["../../utils/date.js", "../../utils/rupiahFormat.js"], (
    { moment },
    { rupiah },
  ) => {
    resolve({ moment, rupiah });
  }, reject);
});

// ambil data dari URL
const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const seats = (params.get("seats") || "").split(",").filter(Boolean);
const promo = params.get("promo") || "";
const payment = params.get("payment");

const price = 40000;
const promos = {
  POPCORN10: (subtotal) => subtotal * 0.1,
  HEMAT15: (subtotal) => Math.min(15000, subtotal),
};
const methods = {
  "debit/credit": "Card",
  transfer: "Bank transfer",
  qris: "QRIS",
  "e-wallet": "E-wallet",
};

// buat random kode booking
const key = "booking" + window.location.search;
let code = localStorage.getItem(key);
if (!code) {
  code = "CP-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  localStorage.setItem(key, code);
}

// cari isi berdasarkan labelnya di kartu tiket
const valueOf = (label) =>
  $(".ticket-card-detail div")
    .filter(
      (_, el) =>
        $(el).text().trim().startsWith(label) && !$(el).children().length,
    )
    .next();

const renderTicket = () => {
  const subtotal = seats.length * price;
  const discount = promos[promo]?.(subtotal) ?? 0;
  const total = rupiah(subtotal - discount);
  const method = methods[payment] ?? "-";
  const time = valueOf("Showtime").text().trim();

  $(".confirmation p")
    .first()
    .text(
      `Booking ${code} is confirmed with ${method}. ${seats.length} seats at ${time}.`,
    );
  $(".ticket-card-detail h1").text(code.toLowerCase());

  valueOf("Payment").text(method);
  valueOf("Total Paid").text(total);

  $(".ticket-card-detail .seats > div:last-child")
    .empty()
    .append(seats.map((seat) => $("<div>").text(seat)));

  const order = $(".ticket-card-order > div:first-child");
  order.text(`${seats.length} seats x ${rupiah(price)}`);
  if (discount > 0) {
    order.append(" . ", $("<span>").text(`${promo} - ${rupiah(discount)}`));
  }
  $(".ticket-card-order > div:last-child").text(total);
};

// judul film
const ticketMovie = async () => {
  const data = await fetchMovieByID("https://api.themoviedb.org/3/movie", id);
  $(".ticket-card h1").text(data.title);
};

renderTicket();
await ticketMovie();

// simpan  booking ticket
const bookings = JSON.parse(localStorage.getItem("bookings")) || [];

if (!bookings.some((b) => b.code === code)) {
  const subtotal = seats.length * price;
  const discount = promos[promo]?.(subtotal) ?? 0;
  const method = methods[payment] ?? "-"; //metode bayar

  bookings.push({
    code,
    movie: $(".ticket-card h1").text().trim(),
    date: valueOf("Date").text().trim(),
    time: valueOf("Showtime").text().trim(),
    studio: valueOf("Studio").text().trim(),
    seats,
    promo,
    payment: method,
    discount,
    total: subtotal - discount,
    url: window.location.pathname + window.location.search,
    status: "confirmed",
  });

  localStorage.setItem("bookings", JSON.stringify(bookings));
}
