define(["moment"], function (moment) {
  const dateFormat = (data, options = {}) => {
    return new Intl.DateTimeFormat("id-ID", options).format(new Date(data));
  };
  return { moment, dateFormat };
});
