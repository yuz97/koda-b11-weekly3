import { options } from "./config.js";

const fetchAllMovies = async (url) => {
  return fetch(`${url}`, options)
    .then((res) => res.json())
    .then((data) => {
      return data;
    })
    .catch((err) => {
      console.log(err);
    });
};

const fetchMovieByID = async (url, id) => {
  return fetch(`${url}/${id}?append_to_response=release_dates`, options)
    .then((res) => res.json())
    .then((data) => {
      return data;
    })
    .catch((err) => {
      console.log(err);
    });
};

export { fetchAllMovies, fetchMovieByID };
