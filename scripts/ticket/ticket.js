const { rupiah } = await new Promise((resolve, reject) => {
  require(["../../utils/rupiahFormat.js"], function ({ rupiah }) {
    return resolve({ rupiah });
  }, reject);
});

const $list = $("section.ticket-card");
const $summary = $(".my-tickets > p");
const $filters = $(".my-tickets > div:nth-child(2) > div:nth-child(2) > div");
let filter = "all";

const getBookings = () => JSON.parse(localStorage.getItem("bookings")) || [];

// "Tuesday, 22 December 2026" -> "Tue, 22 Dec 2026"
const shortDate = (text) =>
  new Date(text.split(", ").pop()).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const createCard = (b) => {
  const $card = $(`
    <div>
      <div class="card-header">
        <h1></h1>
        <div class="confirmed">
          <img src="../assets/black-check-circle.svg" alt="check" />
          <span></span>
        </div>
      </div>
      <div class="card-body">
        <h1></h1>
        <div><img src="../assets/calendar.svg" alt="date" /> <span class="jadwal"></span></div>
        <div><img src="../assets/tv.svg" alt="tv" /> <span class="studio"></span></div>
        <div class="promo"><img src="../assets/percent.svg" alt="percent" /> <span></span></div>
        <div class="seat-list"></div>
        <hr />
      </div>
      <div class="card-footer">
        <div class="price">
          <div>total paid</div>
          <h1></h1>
        </div>
        <div class="button-card">
          <button class="btn-view"><img src="../assets/black-tag.svg" alt="tag" /> View ticket</button>
          <button class="btn-cancel"><img src="../assets/x-circle.svg" alt="cancel" /> Cancel</button>
        </div>
      </div>
    </div>
  `);

  $card.find(".card-header h1").text(b.code);
  $card
    .find(".confirmed span")
    .text(b.status === "confirmed" ? "Confirmed" : "Cancelled");
  $card.find(".card-body h1").text(b.movie);
  $card.find(".jadwal").text(`${shortDate(b.date)} · ${b.time}`);
  $card.find(".studio").text(b.studio);
  $card.find(".seat-list").append(b.seats.map((s) => $("<button>").text(s)));
  $card.find(".price h1").text(rupiah(b.total));

  if (b.discount > 0) {
    $card
      .find(".promo span")
      .text(`Promo ${b.promo} · saved ${rupiah(b.discount)}`);
  } else {
    $card.find(".promo").remove();
  }

  $card.find(".btn-view").on("click", () => openTicket(b));

  if (b.status === "cancelled") {
    $card.find(".btn-cancel").remove();
    $card
      .find(".btn-view")
      .html(`<img src="../assets/light-tag.svg" alt="tag" /> View ticket`);
  } else {
    $card.find(".btn-cancel").on("click", () => cancelBooking(b.code));
  }

  return $card;
};

const render = () => {
  const all = getBookings();
  const confirmed = all.filter((b) => b.status === "confirmed");
  const spent = confirmed.reduce((sum, b) => sum + b.total, 0);

  $summary.text(
    `${all.length} bookings · ${confirmed.length} confirmed · ${all.length - confirmed.length} cancelled · ${rupiah(spent)} spent`,
  );

  const shown = all.filter((b) => filter === "all" || b.status === filter);
  $list.empty().append(shown.map(createCard));

  //jika belum ada tiket munculkan keterangan ini
  if (!shown.length) {
    const pesan = {
      all: "Belum ada tiket.",
      confirmed: "Belum ada tiket confirmed.",
      cancelled: "Belum ada tiket cancel.",
    };
    $list.append($("<p>").text(pesan[filter]));
  }
};

const cancelBooking = (code) => {
  if (!confirm(`Batalkan booking ${code}?`)) return;

  const list = getBookings().map((b) =>
    b.code === code ? { ...b, status: "cancelled" } : b,
  );
  localStorage.setItem("bookings", JSON.stringify(list));
  render();
};

$filters.on("click", function () {
  filter = $(this).text().trim().toLowerCase();
  $filters.removeClass("active");
  $(this).addClass("active");
  render();
});

$filters.first().addClass("active");
render();

//panggil modal konfirmasi tiket saat klik btn view
const $modal = $("section.confirmation").hide();

// cari isi berdasarkan labelnya
const field = (label) =>
  $modal
    .find(".ticket-card-detail  div:has(> img)")
    .filter((_, el) => $(el).text().trim() === label)
    .next();

const openTicket = (b) => {
  // console.log(b.payment);

  const status = b.status === "confirmed" ? "Confirmed" : "Cancelled";
  const subtotal = b.total + b.discount;

  $modal.find(".ticket-card h1").text(b.movie);
  $modal.find(".ticket-card p").text(`${shortDate(b.date)} . ${b.time}`);
  $modal
    .find(".ticket-card span")
    .html(
      `<img src="../assets/black-check-circle.svg" alt="check" /> ${status}`,
    );

  $modal.find(".ticket-card-detail h1").text(b.code);
  field("Date").text(b.date);
  field("Studio").text(b.studio);
  field("Payment method").text(b.payment);
  field("Showtime").text(b.time);
  field("Total Paid").text(rupiah(b.total));

  $modal
    .find(".seats > div:last-child")
    .empty()
    .append(b.seats.map((s) => $("<div>").text(s)));

  const $order = $modal.find(".ticket-card-order > div:first-child");
  $order.text(`${b.seats.length} seats x ${rupiah(subtotal / b.seats.length)}`);
  if (b.discount > 0) {
    $order.append(
      " . ",
      $("<span>").text(`${b.promo} - ${rupiah(b.discount)}`),
    );
  }
  $modal.find(".ticket-card-order > div:last-child").text(rupiah(b.total));

  $modal.show();
};

$modal
  .find(".tag-card button, .card-button button:first-child")
  .on("click", () => $modal.hide());
$modal.find(".card-button button:last-child").on("click", () => window.print());
