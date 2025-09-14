// This function will be called dynamically when Notifications page loads
function initNotifications() {
  console.log("initNotifications ran");

  const notifList = document.getElementById("notifications-list");


  const notifications = [
    {
      id: 1,
      time: "2025-09-10 14:35",
      type: "System",
      sender: "Server",
      title: "System update available",
      body: "A new system update is available. Please update your app to the latest version.",
      read: false,
    },
    {
      id: 2,
      time: "2025-09-09 09:15",
      type: "Message",
      sender: "Admin",
      title: "Welcome to the dashboard!",
      body: "Thank you for signing up. Here are some tips to get started...",
      read: true,
    },
  ];

  function renderNotifications() {
    notifList.innerHTML = "";


    const header = document.createElement("div");
    header.classList.add("notif-row", "header");
    header.innerHTML = `
      <div>Read</div>
      <div>Time</div>
      <div>Type</div>
      <div>Sender</div>
      <div>Title</div>
      <div>Action</div>
    `;
    notifList.appendChild(header);


    notifications.forEach((n) => {
      const row = document.createElement("div");
      row.classList.add("notif-row");
      if (n.read) row.classList.add("read");

      row.innerHTML = `
        <div><input type="checkbox" class="mark-read" ${n.read ? "checked" : ""}></div>
        <div>${n.time}</div>
        <div>${n.type}</div>
        <div>${n.sender}</div>
        <div class="notif-title">${n.title}</div>
        <div><button class="toggle-btn">▼</button></div>
      `;

      notifList.appendChild(row);


      const bodyRow = document.createElement("div");
      bodyRow.classList.add("notif-body-row");
      bodyRow.style.display = "none";
      bodyRow.innerHTML = `<div class="notif-body">${n.body}</div>`;
      notifList.appendChild(bodyRow);


      const toggleBtn = row.querySelector(".toggle-btn");
      toggleBtn.addEventListener("click", () => {
        const isOpen = bodyRow.style.display === "block";
        bodyRow.style.display = isOpen ? "none" : "block";
        toggleBtn.textContent = isOpen ? "▼" : "▲";

        if (!isOpen) {

          n.read = true;
          row.classList.add("read");
          row.querySelector(".mark-read").checked = true;
        }
      });


      const checkbox = row.querySelector(".mark-read");
      checkbox.addEventListener("change", () => {
        n.read = checkbox.checked;
        if (n.read) {
          row.classList.add("read");
        } else {
          row.classList.remove("read");
        }
      });
    });
  }

  renderNotifications();
}
