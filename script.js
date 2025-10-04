document.addEventListener("DOMContentLoaded", () => {
  const signupForm = document.getElementById("signupForm");
  const signinForm = document.getElementById("signinForm");
  const showSignIn = document.getElementById("showSignIn");
  const showSignUp = document.getElementById("showSignUp");

  showSignIn.addEventListener("click", () => {
    signupForm.style.display = "none";
    signinForm.style.display = "block";
  });

  showSignUp.addEventListener("click", () => {
    signinForm.style.display = "none";
    signupForm.style.display = "block";
  });

  // Sign Up
  signupForm.addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    if (password !== confirm) {
      alert("Passwords do not match!");
      return;
    }

    localStorage.setItem("userEmail", email);
    localStorage.setItem("userPassword", password);
    alert("Sign Up successful! Please Sign In.");
    signupForm.reset();
    signinForm.style.display = "block";
    signupForm.style.display = "none";
  });

  // Sign In
  signinForm.addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("signinEmail").value;
    const password = document.getElementById("signinPassword").value;

    const savedEmail = localStorage.getItem("userEmail");
    const savedPassword = localStorage.getItem("userPassword");

    if (email === savedEmail && password === savedPassword) {
      alert("Login successful!");
      window.location.href = "store.html";
    } else {
      alert("Invalid email or password!");
    }
  });
});
