document.addEventListener("DOMContentLoaded", function () {
  feather.replace();
  AOS.init();


  let SignupUsername = document.getElementById("signup-name");
  let SignupEmail = document.getElementById("signup-email");
  let SignupPassword = document.getElementById("signup-password");
  let LoginEmail = document.getElementById("login-email");
  let LoginPassword = document.getElementById("login-password");
  const loginBtn = document.getElementById("login-btn");
  const signUpBtn = document.getElementById("signup-btn");

  const showSignupBtn = document.getElementById("show-signup");
  const showLoginBtn = document.getElementById("show-login");
  const overlayPanel = document.getElementById("overlay-panel");
  const overlayText = document.getElementById("overlay-text");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayDesc = document.getElementById("overlay-desc");

  const forgotPasswordBtn = document.getElementById("forgot-password-btn");
  const forgotOverlay = document.getElementById("forgot-overlay");
  const backFromForgotBtn = document.getElementById("back-from-forgot");
  const sendCodeBtn = document.getElementById("send-code-btn");
  const codeSection = document.getElementById("code-section");
  const resetEmailInput = document.getElementById("reset-email");

  let isCodeSent = false;

  if (overlayPanel) overlayPanel.style.transform = "translateX(0)";

  async function fadeChangeText(newTitle, newDesc) {
    return new Promise((resolve) => {
      if (!overlayText || !overlayTitle || !overlayDesc) return resolve();
      overlayText.classList.add("opacity-0");
      setTimeout(() => {
        overlayTitle.textContent = newTitle;
        overlayDesc.textContent = newDesc;
        overlayText.classList.remove("opacity-0");
        setTimeout(resolve, 500);
      }, 500);
    });
  }

  if (showSignupBtn) showSignupBtn.addEventListener("click", () => {
    fadeChangeText("Join Us Today!", "Create an account to unlock all features.");
    overlayPanel.style.transform = "translateX(0)";
  });
  if (showLoginBtn) showLoginBtn.addEventListener("click", () => {
    fadeChangeText("Welcome Back!", "Log in to continue your journey with us.");
    overlayPanel.style.transform = "translateX(-100%)";
  });


  async function handleSignup() {
    const name = SignupUsername.value.trim();
    const email = SignupEmail.value.trim();
    const password = SignupPassword.value;

    if (!name || !email || !password) {
      alert("Please fill all signup fields.");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/registration/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: name,
          email: email,
          password1: password,
          password2: password,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Signup successful! You can now log in.");
        showLoginBtn.click();
      } else {
        let message = "";
        for (let key in data) {
          message += `${key}: ${data[key]}\n`;
        }
        alert("Signup error:\n" + message);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred during signup.");
    }
  }

  async function handleLogin() {
    const email = LoginEmail.value.trim();
    const password = LoginPassword.value;

    if (!email || !password) {
      alert("Please fill all login fields.");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/jwt/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        alert("Login successful!");
        window.location.href = "home.html";
      } else {
        let message = "";
        for (let key in data) {
          message += `${key}: ${data[key]}\n`;
        }
        alert("Login error:\n" + message);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred during login.");
    }
  }

  if (signUpBtn) signUpBtn.addEventListener("click", handleSignup);
  if (loginBtn) loginBtn.addEventListener("click", handleLogin);

  function hideSendCodeButton() {
    if (!sendCodeBtn) return;
    sendCodeBtn.classList.add("opacity-0", "pointer-events-none");
  }
  function showSendCodeButton() {
    if (!sendCodeBtn) return;
    sendCodeBtn.classList.remove("pointer-events-none");
    sendCodeBtn.classList.remove("opacity-0");
  }
  function disableResetEmail() {
    if (!resetEmailInput) return;
    resetEmailInput.disabled = true;
    resetEmailInput.classList.add("opacity-50");
  }
  function enableResetEmail() {
    if (!resetEmailInput) return;
    resetEmailInput.disabled = false;
    resetEmailInput.classList.remove("opacity-50");
  }
  function showCodeInner() {
    if (!codeSection) return;
    const inner = codeSection.querySelector("div");
    if (!inner) return;
    inner.classList.remove("hidden");
    setTimeout(() => inner.classList.remove("opacity-0"), 10);
  }
  function hideCodeInner(immediate = false) {
    if (!codeSection) return;
    const inner = codeSection.querySelector("div");
    if (!inner) return;
    inner.classList.add("opacity-0");
    if (immediate) {
      inner.classList.add("hidden");
    } else {
      setTimeout(() => inner.classList.add("hidden"), 300);
    }
  }

  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener("click", () => {
      if (forgotOverlay) forgotOverlay.classList.remove("translate-y-full");
    });
  }
  if (backFromForgotBtn) {
    backFromForgotBtn.addEventListener("click", () => {
      if (!codeSection) return;
      if (isCodeSent) {
        isCodeSent = false;
        enableResetEmail();
        showSendCodeButton();
        hideCodeInner();
        codeSection.classList.add("frosted");
        return;
      }
      if (codeSection.classList.contains("frosted")) {
        if (forgotOverlay) forgotOverlay.classList.add("translate-y-full");
        isCodeSent = false;
        enableResetEmail();
        showSendCodeButton();
        hideCodeInner(true);
        return;
      }
    });
  }
  if (sendCodeBtn) {
    sendCodeBtn.addEventListener("click", () => {
      if (!codeSection) return;
      isCodeSent = true;
      hideSendCodeButton();
      disableResetEmail();
      codeSection.classList.remove("frosted");
      showCodeInner();
    });
  }
});
