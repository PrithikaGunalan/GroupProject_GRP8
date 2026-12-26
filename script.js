document.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  // 1. Highlight the active navigation link dynamically
  document.querySelectorAll("nav ul li a").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });

  // 2. Toggle Login Icon -> Logout Icon when signed in
  const authLink = document.getElementById("auth-link");
  const authText = document.getElementById("auth-text");
  const adminNav = document.getElementById("admin-nav");

  if (authLink && authText) {
    if (isLoggedIn) {
      authLink.href = "#";
      authLink.title = "Logout";
      authLink.classList.add("logout-state");
      authText.textContent = "Logout";

      authLink.addEventListener("click", (e) => {
        e.preventDefault();
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("loggedInUser");
        alert("You have been logged out.");
        window.location.href = "login.html";
      });
    } else {
      authLink.href = "login.html";
      authLink.title = "Login";
      authLink.classList.remove("logout-state");
      authText.textContent = "Login";
    }
  }

  // 3. Hide Admin link in navbar when logged out
  if (adminNav && !isLoggedIn) {
    adminNav.classList.add("hidden");
  }

  // 4. Block access to admin.html if not logged in
  if (currentPage === "admin.html" && !isLoggedIn) {
    alert("Access denied. Please log in first.");
    window.location.href = "login.html";
  }

  // 5. Handle Login Form Submission
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value.trim();
      const errorMsg = document.getElementById("login-error");

      // Update credentials here if your group uses different ones
      if (username === "admin" && password === "admin123") {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("loggedInUser", username);
        window.location.href = "admin.html";
      } else if (errorMsg) {
        errorMsg.textContent = "Invalid username or password.";
      } else {
        alert("Invalid username or password.");
      }
    });
  }
});
