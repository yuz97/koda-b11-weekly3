import moment from "https://cdn.jsdelivr.net/npm/moment@2.31.0/+esm";

const dateFormat = (data, options = {}) => {
  return new Intl.DateTimeFormat("id-ID", options).format(new Date(data));
};

export { moment, dateFormat };
