const authentication = window.localStorage.getItem("users");
const data = JSON.parse(authentication);

const login = $("a.login");
const register = $("a.register");
const ticketOwner = $("a.ticket-owner").hide();
const userChip = $("a.user-chip").hide();

if (data.length > 0) {
  // jika ada data user sembunyikan login dan register
  $(login).hide();
  $(register).hide();

  //tampilkan ticket dan username
  $(ticketOwner).show();
  $(userChip).show();

  //show ticket owner
  data.forEach((item) => {
    // pastikan user memasukkan email
    const email = item.email;
    const username = $(".user-info .name");
    //potong nama sebelum @
    const name = email.substring(0, email.indexOf("@"));
    const capitalName =
      String(name).charAt(0).toUpperCase() + String(name).slice(1);
    $(username).text(capitalName);

    //ambil nama pertama
    const fName = $(".user-chip .avatar");
    const firstChar = email.substring(0, 1).toUpperCase();
    $(fName).text(firstChar);

    //set role
    const role = $(".user-info small");
    $(role).text("CUSTOMER");
  });
} else {
  // munculkan jika kosong
  $(login).show();
  $(register).show();
}
