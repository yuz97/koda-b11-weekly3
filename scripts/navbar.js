//show pop up profile
const userProfile = $(".user-chip");
const floatCardProfile = $(".floating-card").hide();

userProfile.on("click", function () {
  $(floatCardProfile).toggle();
});

//logout
const logout = $(".logout");
$(logout).on("click", function () {
  // remove data local storage
  window.localStorage.removeItem("users");
  //lempar ke halaman login
  window.location.href = "../auth/login.html";
});
