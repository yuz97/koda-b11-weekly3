import { options } from "../utils/config.js";
import { dateFormat } from "../utils/date.js";

// search params by ID
const id = new URLSearchParams(window.location.search).get("id");

async function getDetailMovie() {
  fetch(
    `https://api.themoviedb.org/3/movie/${id}?append_to_response=release_dates`,
    options,
  )
    .then((res) => res.json())
    .then((data) => {
      //image
      const img = document.querySelector(".card-header img");
      img.setAttribute("src", "https://tmdb.org/t/p/w500" + data.poster_path);
      img.setAttribute("alt", data.title);

      //title
      const title = document.querySelector(".card-body h1");
      title.textContent = data.title;

      //description
      const description = document.querySelector("p.description");
      description.textContent = data.overview;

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

      //genre
      const container = document.querySelector(".card-body .category");
      const genreTemplate = container.querySelector("div");

      genreTemplate.remove();

      data.genres.forEach((item) => {
        //cek ada icon genre atau tidak jika tidak ada tdk usah ditampilkan
        const iconName = genreIcons[item.id];
        if (!iconName) {
          return;
        }

        // clone
        const clone = genreTemplate.cloneNode(true);

        const span = clone.querySelector("span");
        span.textContent = item.name;

        const icon = clone.querySelector("img");

        icon.setAttribute("src", `../../assets/genre/${iconName}.svg`);
        icon.setAttribute("alt", item.name);

        //bungkus kedalam template genre
        container.appendChild(clone);
      });

      //duration
      const duration = document.querySelector(".rating span.duration");

      //rating
      const rating = document.querySelector(".rating .rate");
      //cari data negara ID
      const countryData = data.release_dates?.results?.find(
        (item) => item.iso_3166_1 === "ID",
      );

      // console.log(countryData.release_dates[0].certification);
      const rt = countryData?.release_dates[0]?.certification;
      if (rt) {
        rating.textContent = `Rated ${countryData.iso_3166_1}-${rt}`;
      } else {
        rating.textContent = `No rating yet`;
      }

      //hours
      const hours = Math.floor(data.runtime / 60); //1 jam 60 menit
      const minutes = data.runtime % 60; //cek habis dibagi 60 /1 menit 60 detik
      duration.textContent = `${hours}h ${minutes}m`;

      //showtime
      const showtime = document.querySelector(".card-pickdate .date");
      const day = showtime.querySelector("div");
      const date = showtime.querySelector("span");

      day.textContent = dateFormat(data.release_date, {
        weekday: "long",
      });

      date.textContent = dateFormat(data.release_date, {
        weekday: "short",
        day: "numeric",
        month: "short",
      });

      //hour
      // const hour = document.querySelector(".hours > div > h1 ");
      // hour.textContent = dateFormat(data.release_date, {
      //   hour: "2-digit",
      //   minute: "2-digit",
      // });
    })
    .catch((err) => {
      console.log(err);
    });
}

await getDetailMovie();

async function getMarquee() {
  fetch("https://api.themoviedb.org/3/movie/now_playing", options)
    .then((res) => res.json())
    .then((data) => {
      const container = document.querySelector(".card-section");
      const cardTemplate = document.querySelector(".card-section .card");
      cardTemplate.remove();

      // tampilkan data hanya 4 dengan slice
      data.results.slice(0, 4).forEach((item) => {
        const clone = cardTemplate.cloneNode(true);

        //load gambar
        const img = clone.querySelector(".card-image >img");
        img.setAttribute("src", "https://tmdb.org/t/p/w500" + item.poster_path);
        img.setAttribute("alt", item.title);

        //load title
        const title = clone.querySelector(".card-description h1");
        title.textContent = item.title;

        //bungkus clone kedalam container
        container.appendChild(clone);
      });
    })
    .catch((err) => console.log(err));
}

await getMarquee();
