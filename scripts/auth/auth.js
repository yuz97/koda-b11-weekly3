const form = $("form");
const getUser = JSON.parse(window.localStorage.getItem("users")) || [];

//  check password
const checkPwd = (str) => {
  if (str.length < 6) {
    alert("too short,min 6 characters");
    return false;
  } else if (str.length > 50) {
    alert("to long,min 6 characters");
    return false;
  } else if (str.search(/\d/) == -1) {
    alert("at least have 1 number");
    return false;
  } else if (str.search(/[a-zA-Z]/) == -1) {
    alert("at least have 1 character");
    return false;
  }
  return true;
};

// show hide password login
const eye = $(".eye");
const eyeOff = $(".eye-off").hide();
const password = $(".input-password");
$(eye).on("click", function () {
  $(password).attr("type", "text");
  $(eyeOff).show();
});

$(eyeOff).on("click", function () {
  $(password).attr("type", "password");
  $(eyeOff).hide();
  $(eye).show();
});

// show hide konfirmasi password
const eyeConfirm = $(".eye-confirmation");
const eyeOffConfirm = $(".eye-off-confirmation").hide();
const passwordConfirm = $(".input-password-confirmation");
$(eyeConfirm).on("click", function () {
  $(passwordConfirm).attr("type", "text");
  $(eyeOffConfirm).show();
});

$(eyeOffConfirm).on("click", function () {
  $(passwordConfirm).attr("type", "password");
  $(eyeOffConfirm).hide();
  $(eyeConfirm).show();
});

//auth register
const register = () => {
  form.on("submit", function (e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    // console.log(data);

    //name
    const name = data.name.trim();

    //validasi email
    const regEx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const email = data.email.trim();
    const isEmail = regEx.test(email);

    const isEmailExist = getUser.some((user) => user.email === email);
    if (isEmailExist) {
      alert("Email already registered!");
      return;
    }

    //password
    const password = checkPwd(data.password);
    if (!password) return;

    //matched password dan password_confirmation
    if (data.password !== data.password_confirmation) {
      alert("password doesn't matched");
      return;
    }

    // Simpan ke array & localStorage jika semua validasi lolos
    getUser.push(data);
    localStorage.setItem("users", JSON.stringify(getUser));
    e.target.reset();
    window.location.href = "../auth/login.html";
  });
};

// auth login
const login = () => {
  form.on("submit", function (e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    //cek email dan password
    const regEx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const email = data.email.trim();
    const isEmail = regEx.test(email);

    const checkPassword = checkPwd(data.password);
    // jika bukan email
    if (!isEmail || !checkPassword) {
      alert("please enter valid email and password!");
      return;
    }

    const matchedUser = getUser.find(
      (user) => user.email === email && user.password === data.password,
    );

    if (!matchedUser) {
      alert("account is not registered!");
      return;
    }
    // getUser.push(data);
    window.localStorage.setItem("users", JSON.stringify(getUser));
    // form data kosongkan kembali
    e.target.reset();
    window.location.href = "../home/homepage.html";
  });
};

//cek posisi registrasi atau login jika ada password-confirmation arahkan ke register

const registerPage = $("input[name='password_confirmation']").length > 0;
if (registerPage) {
  register(); //arahkan  ke register
} else {
  login(); //arahkan ke login
}
