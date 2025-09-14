function initProfile() {
  const form = document.getElementById("profile-form");
  const logoutBtn = document.getElementById("logout-btn");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = {
      name: form.name.value,
      email: form.email.value,
      position: form.position.value,
    };

    console.log("Profile updated:", data);
    alert("Profile updated successfully!");
  });

  logoutBtn.addEventListener("click", () => {
    alert("Logging out...");
  });
}
