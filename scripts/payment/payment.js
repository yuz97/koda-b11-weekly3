import { fetchMovieByID } from "../../utils/fetchMovie.js";

//load moment dan rupiah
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

let promo = params.get("promo") || "";

const price = 40000;
const promos = {
  POPCORN10: (subtotal) => subtotal * 0.1,
  HEMAT15: (subtotal) => Math.min(15000, subtotal),
};

// order
const renderOrder = () => {
  const subtotal = seats.length * price;
  const discount = promos[promo]?.(subtotal) ?? 0;

  $("#seat-list")
    .empty()
    .append(seats.map((seat) => $("<div>").addClass("seat-numb").text(seat)));

  $("#seat-label").text(`Seats (${seats.length} x ${rupiah(price)})`);
  $("#subtotal").text(rupiah(subtotal));
  $("#discount-value").text(discount ? `- ${rupiah(discount)}` : rupiah(0));
  $("#total").text(rupiah(subtotal - discount));

  $(".discount").toggle(discount > 0);
  $("#discount-text").text(`${promo} applied, saving ${rupiah(discount)}`);

  // diteruskan ke payment-2
  $("#movie-id").val(id);
  $("#seats-input").val(seats.join(","));
  $("#promo-code").val(promo);

  $("#btn-back").attr("href", `../seat/seat-selection-1.html?id=${id}`);
};

$("#remove-promo").on("click", () => {
  promo = "";
  renderOrder();
});

// movie detail
const ticketMovie = async () => {
  const data = await fetchMovieByID("https://api.themoviedb.org/3/movie", id);

  // image
  const img = $("section.showtime .card-movie img").first();
  img.attr("src", "https://tmdb.org/t/p/w500" + data.poster_path);
  img.attr("alt", data.title);

  // title
  $(".card-movie h1").text(data.title);

  // date
  const dateDiv = $(".date-time div:nth-child(1)");
  const calendarImg = dateDiv.find("img");
  dateDiv
    .empty()
    .append(calendarImg, moment(data.release_date).format("ddd,DD MMM"));

  // rating US atau ID kalo gak ada US
  const getCert = (country) =>
    data.release_dates.results
      .find((item) => item.iso_3166_1 === country)
      ?.release_dates.find((val) => val.certification)?.certification;

  $(".date-time div:nth-child(3)").text(
    getCert("US") || getCert("ID") || "not rated",
  );

  // duration
  const durationDiv = $(".room div:nth-child(2)");
  const durationImg = durationDiv.find("img");
  const hours = Math.floor(data.runtime / 60);
  const minutes = data.runtime % 60;

  durationDiv.empty().append(durationImg, `${hours}h ${minutes}m`);
};

renderOrder();
await ticketMovie();
