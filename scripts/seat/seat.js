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

// search by ID
const id = new URLSearchParams(window.location.search).get("id");

const ticketMovie = async () => {
  const data = await fetchMovieByID("https://api.themoviedb.org/3/movie", id);

  //image
  const img = $("section.showtime .card-movie img").first();
  img.attr("src", "https://tmdb.org/t/p/w500" + data.poster_path);
  img.attr("alt", data.title);

  //title
  const title = $(".card-movie h1");
  title.text(data.title);

  //date
  const dateDiv = $(".date-time div:nth-child(1)");
  const calendarImg = $(dateDiv).find("img");
  dateDiv
    .empty()
    .append(calendarImg, moment(data.release_date).format("ddd,DD MMM"));

  //rating
  const rate = $(".date-time div:nth-child(3)");
  rate.text("not rated");

  const releaseDate = data.release_dates.results;

  releaseDate.forEach((item) => {
    //   console.log(item.release_dates[0].certification);
    const cert = item.release_dates.find((val) => {
      return val.certification;
    })?.certification;

    if (item.iso_3166_1 === "US" && cert) {
      rate.text(cert);
    } else if (item.iso_3166_1 === "ID" && cert) {
      rate.text(cert);
    }
  });

  //duration
  const durationDiv = $(".room div:nth-child(2)");
  const durationImg = $(durationDiv).find("img");

  //hours
  const hours = Math.floor(data.runtime / 60);
  const minutes = data.runtime % 60;

  durationDiv.empty().append(durationImg, `${hours}h ${minutes}s`);
};

await ticketMovie();

//harga per kursi
const seatPrice = 40000;
//max kursi
const maxSeats = 8;

//seat taken
const seatstaken = $(".seat-group .taken");
seatstaken.css("cursor", "not-allowed");
seatstaken.prop("disabled", true);

//select seats
const seats = $(".seat-group .seat:not(.taken)");
seats.css("cursor", "pointer");
seats.hover(
  function () {
    $(this).css("background-color", "#9e7c5f");
  },
  function () {
    if (!$(this).hasClass("selected")) {
      $(this).css("background-color", "#3d4d4d");
    }
  },
);

//jka seat di klik
seats.on("click", function () {
  const isSelected = $(this).hasClass("selected");
  const currentSelected = $(".seat-group .seat.selected").length;

  //cek kursi max 8 jika sudah pilih hilangkan class selected
  if (!isSelected && currentSelected >= maxSeats) {
    alert("max seats only 8");
    return;
  }

  //ubah warna
  $(this).toggleClass("selected");
  if ($(this).hasClass("selected")) {
    $(this).css("background-color", "#9e7c5f");
  } else {
    $(this).css("background-color", "#3d4d4d");
  }

  updateOrderan();
});

let activePromo = null;
let activeCode = "";

const promos = {
  POPCORN10: { type: "percent", value: 0.1 }, // Diskon 10%
  HEMAT15: { type: "nominal", value: 15000 }, // Potongan Rp 15.000
};

function updateOrderan() {
  const selectedSeat = $(".seat-group .seat.selected");
  const countSeat = selectedSeat.length;
  const listSeat = [];

  //ambil huruf dan nomor kursi
  selectedSeat.each(function (item) {
    const row = $(this).closest(".seat-row").find(".row-label").text().trim(); //ambil huruf kursi
    const number = $(this).text().trim(); //ambil nomor
    listSeat.push(`${row}${number}`);
  });

  //hitung kursi * harga
  const subTotal = countSeat * seatPrice;

  //promo diskon
  let discount = 0;
  if (activePromo && subTotal > 0) {
    if (activePromo.type === "percent") {
      discount = subTotal * activePromo.value;
    } else if (activePromo.type === "nominal") {
      discount = Math.min(subTotal, activePromo.value);
    }
  }

  const grandTotal = subTotal - discount;
  const formOrder = $(".order form");
  const chosenSeat = formOrder.children("div").eq(1); //ambil div index 1
  const seatNum = $(".seat-numb"); // class seat-numb
  const sumSeat = formOrder.find(".seats-order"); //seats 0 x 40.000
  const subtotalPrice = sumSeat.next("div"); // 0 setelah class seats-order
  const discountPrice = formOrder
    .find("div:contains('Promo discount')")
    .next("div"); //cari promo diskon
  const totalPrice = formOrder.find(".angka"); // class angka
  const btnContinue = formOrder.find(".btn-continue"); //tombol continue

  //cek jika kursi lebih dari 0
  if (countSeat > 0) {
    chosenSeat.hide();
    seatNum.empty();

    listSeat.forEach(function (seat) {
      seatNum.append(`<span class="seat-badge">${seat}</span>`);
    });

    btnContinue.prop("disabled", false).text("Continue to payment"); //ubah disable button ke enable dan lanjutkan pembayaran
  } else {
    chosenSeat.text("No seats picked yet");
    seatNum.empty();
    btnContinue.prop("disabled", true).text("Select seats to continue");
  }

  sumSeat.text(`Seats (${countSeat} x Rp 40.000)`);
  subtotalPrice.text(rupiah(subTotal)); //subtotal
  if (discount > 0) {
    discountPrice.text(rupiah(discount));
  } else {
    discountPrice.text("Rp 0");
  }
  totalPrice.text(rupiah(grandTotal)); //total akhir setelah diskon

  $("#movie-id").val(id); //ambil input movie id
  //kirim no.kursi dan kode promo
  $('input[name="seats"]').val(listSeat.join(","));
  $('input[name="promo"]').val(activeCode);
}

function addPromoCode() {
  const input = $(".promo-input input[type='text']");
  const promoCode = $(".promo-try span.promo-badge");
  const applyBtn = $(".promo-input button");
  const diskHemat = $(".discount.hemat");
  const diskPopcorn = $(".discount.popcorn");

  diskHemat.hide();
  diskPopcorn.hide();

  promoCode.css("cursor", "pointer");

  promoCode.on("click", function () {
    const code = $(this).text().replace("%", "").trim();
    input.val(code);
  });

  applyBtn.on("click", function () {
    const code = input.val().trim().toUpperCase();
    diskHemat.hide();
    diskPopcorn.hide();

    if (promos[code]) {
      activePromo = promos[code];
      activeCode = code;
      updateOrderan();

      if (code === "HEMAT15") {
        diskHemat.show();
      } else if (code === "POPCORN10") {
        diskPopcorn.show();
      }
    } else {
      activePromo = null;
      updateOrderan();
      activeCode = "";

      alert("Kode promo tidak valid!");
    }
  });

  //jika tombol x  di klik pada button diskon tutup
  $(".discount button").on("click", function () {
    diskHemat.hide();
    diskPopcorn.hide();
    activeCode = "";
    activePromo = null;
    updateOrderan();
  });
}

addPromoCode();
