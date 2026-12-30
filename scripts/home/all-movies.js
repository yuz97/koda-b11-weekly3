import { options } from "../../utils/config.js";

const url = new URL(window.location.href);
const page = Number(url.searchParams.get("page")) || 1;
const limit = 6;
const offset = (page - 1) * limit;

const getMovies = fetch(
  "https://api.themoviedb.org/3/movie/now_playing",
  options,
)
  .then((res) => res.json())
  .then((data) => {
    const movie = data.results.slice(offset, offset + limit);
    const container = document.querySelector(".card-movies ");
    const cardTemplate = document.querySelector(
      ".card-movies > .card:has(.card-header)",
    );
    // console.log(cardTemplate);

    // lakukan loop jika template card masih ada 6
    // const cardTemplate = document.querySelectorAll(".card-movies > .card")[1];
    // document.querySelectorAll(".card-movies > .card").forEach((el, i) => {
    //   if (i > 0) {
    //     el.remove();
    //   }
    // });

    //jika sisa 1 remove langsung
    cardTemplate.remove();

    movie.forEach((item) => {
      //clone card
      const clone = cardTemplate.cloneNode(true);

      // judul movies
      const title = clone.querySelector(".movie-title");
      title.textContent = item.title;

      // gambar movies
      const img = clone.querySelector(".movie-img");
      img.setAttribute("src", "https://tmdb.org/t/p/w500" + item.poster_path);
      img.setAttribute("alt", item.title);

      //jam tayang
      const times = clone.querySelector(".card-time");
      const releaseDate = new Date(item.release_date);
      times.textContent = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "2-digit",
      }).format(releaseDate);

      //deskripsi
      const description = clone.querySelector(".movie-description");
      description.textContent = item.overview.substring(0, 100);

      //detail Movie
      const detailMovie = clone.querySelector(".card-footer a");
      let res = detailMovie.setAttribute(
        "href",
        `/home/detail-with-showtime.html?id=${item.id}`,
      );

      //bungkus card(clone) kedalam container
      container.appendChild(clone);
    });
  })
  .catch((err) => {
    console.log(err);
    // throw new Error("oops something when wrong try again!", err.message);
  });

//pagination
function pageNumber(num) {
  const pageSection = document.querySelector(".btn-pagination");
  const pagination = document.createElement("a");

  const link = `?page=${num}`;
  pagination.setAttribute("href", link);
  pagination.textContent = num;
  pagination.classList.add("pagination-link");

  if (num === page) {
    pagination.classList.add("active");
  }

  pagination.addEventListener("click", () => {
    document.querySelectorAll("pagination-link").forEach((el) => {
      el.classList.remove("active");
    });
    pagination.classList.add("active");
  });

  pageSection.appendChild(pagination);

  return pagination;
}

pageNumber(1);
pageNumber(2);
pageNumber(3);
pageNumber(4);
