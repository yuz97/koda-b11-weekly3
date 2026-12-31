import { options } from "../../utils/config.js";
import { dateFormat } from "../../utils/date.js";
import { fetchAllMovies, fetchMovieByID } from "../../utils/fetchMovie.js";

// search params by ID
const id = new URLSearchParams(window.location.search).get("id");

//get Detail Movie By ID
const detailMovie = async () => {
  //section movie
  const data = await fetchMovieByID("https://api.themoviedb.org/3/movie", id);

  const container = document.querySelector("section.movie");
  const cardTemplate = document.querySelector("section.movie > .card");
  cardTemplate.remove();

  const clone = cardTemplate.cloneNode(true);

  //title
  const title = clone.querySelector(".card-body h1");
  title.textContent = data.title;

  //description
  const description = clone.querySelector("p.description");
  description.textContent = data.overview;

  //image
  const img = clone.querySelector(".card-header img");
  img.setAttribute("src", "https://tmdb.org/t/p/w500" + data.poster_path);
  img.setAttribute("alt", data.title);

  //rating
  const rate = clone.querySelector(".rating span.rate");

  const releaseDate = data.release_dates.results;

  releaseDate.forEach((item) => {
    if (item.iso_3166_1 === "US") {
      // console.log(item.release_dates[0].certification);
      rate.textContent = "Rated " + item.release_dates[0].certification;
    } else if (item.iso_3166_1 === "ID") {
      rate.textContent = "Rated " + item.release_dates[0].certification;
    } else {
      rate.textContent = "No Rated Yet ";
    }
  });

  //duration
  const duration = clone.querySelector(".rating span.duration");

  const hours = Math.floor(data.runtime / 60); //1 jam 60 menit
  const minutes = data.runtime % 60; //cek jika habis dibagi 60 berarti 1 menit
  duration.textContent = `${hours}h ${minutes}m`;

  //genre icon
  const genreIcons = {
    28: "zap", // Action
    12: "compass", // Adventure
    16: "star", // Animation
    35: "smile", // Comedy
    80: "shield", // Crime
    18: "feather", // Drama
    27: "moon", // Horror
    10749: "heart", // Romance
    878: "cpu", // Science Fiction
    53: "activity", // Thriller
    14: "cloud", // Fantasy,
  };

  //category
  const categoryGenre = clone.querySelector(".card-body .category");
  const genreTemplate = categoryGenre.querySelector("div");
  // genreTemplate.style.padding = "5px";
  // genreTemplate.style.backgroundColor = "red";
  // genreTemplate.style.display = "flex";
  genreTemplate.classList.add("category");

  genreTemplate.remove();

  data.genres.forEach((item) => {
    //cek ada icon genre atau tidak jika tidak ada tdk usah ditampilkan
    const iconName = genreIcons[item.id];
    if (!iconName) {
      return;
    }

    // clone
    const genreClone = genreTemplate.cloneNode(true);

    const span = genreClone.querySelector("span");
    span.textContent = item.name;

    const icon = genreClone.querySelector("img");

    icon.setAttribute("src", `../../assets/genre/${iconName}.svg`);
    icon.setAttribute("alt", item.name);
    categoryGenre.appendChild(genreClone);
  });

  container.appendChild(clone);

  //section showtime
  const showtime = document.querySelector(".card-pickdate .date");

  //hari
  const date = showtime.querySelector("div");
  date.textContent = dateFormat(data.release_date, {
    weekday: "long",
  });
  //hari,tgl dan bulan
  const time = showtime.querySelector("span");
  time.textContent = dateFormat(data.release_date, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

await detailMovie();

//get ALl Movie Marquee
async function getMarquee() {
  const data = await fetchAllMovies(
    "https://api.themoviedb.org/3/movie/now_playing",
  );
  const container = document.querySelector(".card-section");
  const cardTemplate = document.querySelector(".card-section .card");
  cardTemplate.remove();

  // tampilkan data hanya 4 dengan slice
  data.results.slice(0, 4).forEach((item) => {
    const clone = cardTemplate.cloneNode(true);
    //load gambar
    const img = clone.querySelector(".card-image > img");
    img.setAttribute("src", "https://tmdb.org/t/p/w500" + item.poster_path);
    img.setAttribute("alt", item.title);
    //load title
    const title = clone.querySelector(".card-description h1");
    title.textContent = item.title;
    const viewFilm = clone.querySelector("a.view-film");
    viewFilm.setAttribute(
      "href",
      `/home/detail-with-showtime.html?id=${item.id}`,
    );
    //bungkus clone kedalam container
    container.appendChild(clone);
  });
}

await getMarquee();
