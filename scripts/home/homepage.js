import { fetchAllMovies, fetchMovieByID } from "../../utils/fetchMovie.js";

// load moment
const { moment } = await new Promise((resolve, reject) => {
  require(["../../utils/date.js"], function ({ moment }) {
    return resolve({ moment });
  }, reject);
});

//get all movie
const movies = await fetchAllMovies(
  "https://api.themoviedb.org/3/movie/now_playing",
);

const container = $(".list-card-now-showing");
const card = $(".list-card-now-showing .card");

$(card).remove();

const data = movies.results.slice(0, 4);

//get detail movie
const moviesWithDetail = await Promise.all(
  data.map(async (item) => {
    const detail = await fetchMovieByID(
      "https://api.themoviedb.org/3/movie",
      item.id,
    );

    // console.log(detail);

    return { ...item, runtime: detail.runtime };
  }),
);

moviesWithDetail.forEach((item) => {
  //clone
  const clone = card.clone(true);

  //   poster
  const posterUrl = "https://tmdb.org/t/p/w500" + item.poster_path;
  const header = clone.find(".card-header img");
  header.attr("src", posterUrl);
  header.attr("alt", item.title);

  //time
  const time = clone.find(".card-time");
  time.text(moment(item.release_date).format("ddd, DD MMM YYYY"));

  //title
  const title = clone.find("h2");
  title.text(item.title);

  //description
  const description = clone.find("p.description");
  description.text(item.overview.substring(0, 90) + "...");

  //duration
  const duration = clone.find(".hours");
  const hours = Math.floor(item.runtime / 60); //1 jam 60 menit
  const minutes = item.runtime % 60;
  duration.text(`${hours}h ${minutes}m`);

  //get ticket by movie id
  const getTicket = clone.find("a.get-ticket");

  //jika belum login lempar ke halaman login
  getTicket.on("click", function (e) {
    e.preventDefault();
    const currentUser = localStorage.getItem("users");
    if (!currentUser) {
      window.location.href = "../../auth/login.html";
      return;
    }
  });

  getTicket.attr("href", `../../seat/seat-selection-1.html?id=${item.id}`);

  const genreIcons = {
    28: { icon: "zap", name: "Action" },
    12: { icon: "compass", name: "Adventure" },
    16: { icon: "star", name: "Animation" },
    35: { icon: "smile", name: "Comedy" },
    80: { icon: "shield", name: "Crime" },
    18: { icon: "feather", name: "Drama" },
    27: { icon: "moon", name: "Horror" },
    10749: { icon: "heart", name: "Romance" },
    878: { icon: "cpu", name: "Sci-Fi" },
    53: { icon: "activity", name: "Thriller" },
    14: { icon: "cloud", name: "Fantasy" },
  };

  //category genre
  const categoryGenre = clone.find(".card-body .category");
  const genreTemplate = categoryGenre.find("div").first();
  genreTemplate.remove();

  //loop gender ID
  const genres = item.genre_ids;

  genres.map((id) => {
    // kalo gender ID gak sama jgn tampilkan
    const iconName = genreIcons[id];
    if (!iconName) {
      return;
    }
    const genreClone = genreTemplate.clone(true);
    const imgGendre = genreClone.find(".img-gendre");
    imgGendre.attr("src", `../../assets/genre/dark-${iconName.icon}.svg`);
    imgGendre.attr("alt", iconName.name);

    switch (iconName.name) {
      case "Sci-Fi":
        genreClone.empty().addClass("sci");
        break;
      case "Adventure":
        genreClone.empty().addClass("adventure");
        break;
      case "Thriller":
        genreClone.empty().addClass("thriller");
        break;
      case "Adventure":
        genreClone.empty().addClass("adventure");
        break;
      case "Animation":
        genreClone.empty().addClass("animation");
        break;
      case "Horror":
        genreClone.empty().addClass("horror");
        break;
      case "Action":
        genreClone.empty().addClass("action");
        break;
      case "Comedy":
        genreClone.empty().addClass("comedy");
        break;
      case "Romance":
        genreClone.empty().addClass("romance");
        break;
      case "Drama":
        genreClone.empty().addClass("drama");
        break;
      case "Crime":
        genreClone.empty().addClass("crime");
        break;
      default:
        console.log("genre not found");
        break;
    }

    genreClone.empty().append(imgGendre, ` ${iconName.name}`);

    categoryGenre.append(genreClone);
  });

  container.append(clone);
});
