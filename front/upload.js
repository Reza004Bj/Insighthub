function initUpload() {
  console.log("initUpload ran"); // test if it loads

  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const filesList = document.getElementById("files-list");
  const noFilesMsg = document.getElementById("no-files-message");


  let uploadedFiles = [];

  const API_BASE = "http://127.0.0.1:8000/api/documents/";
  const token = localStorage.getItem("access");

  const socket = new WebSocket("ws://127.0.0.1:8000/ws/notifications/");

  socket.onopen = () => {
  console.log("✅ WebSocket connection open");
  };

  socket.onmessage = (e) => {
  console.log("📩 WebSocket message:", e.data);
  const data = JSON.parse(e.data);

  // find row by filename
  const rows = document.querySelectorAll(".file-row");
  rows.forEach(row => {
    const nameCell = row.querySelector(".file-name");
    if (nameCell && nameCell.textContent === data.name) {
      const statusCell = row.querySelector(".file-status");
      statusCell.textContent = data.status;
      statusCell.className = "file-status " + data.status;
    }
  });
  };

  socket.onclose = (e) => {
  console.log("⚠️ WebSocket closed", e);
  };
  socket.onerror = (err) => console.error("WebSocket error", err);

  async function fetchFiles() {
    try {
      const headers = {"Authorization": `Bearer ${token}`};
      const res = await fetch(API_BASE, { method: "GET", headers });
      if (!res.ok) throw new Error("Failed to fetch files");
      uploadedFiles = await res.json();
      renderFiles(uploadedFiles);
    } catch (err) {
      console.error(err);
    }
  }

  function renderFiles(files) {
    filesList.innerHTML = "";

    if (!files || files.length === 0) {
      noFilesMsg.style.display = "block";
      return;
    } else {
      noFilesMsg.style.display = "none";
    }

    const header = document.createElement("div");
    header.classList.add("file-row", "header");
    header.innerHTML = `
        <div class="file-name">File Name</div>
        <div class="file-size">Size</div>
        <div class="file-user">User</div>
        <div class="file-date">Date</div>
        <div class="file-status">Status</div>
        <div class="file-actions"><div class="actions-header-text">Actions</div></div>
    `;
    filesList.appendChild(header);

    files.forEach(file => {
      const row = document.createElement("div");
      row.classList.add("file-row");
      row.innerHTML = `
        <div class="file-name">${file.name}</div>
        <div class="file-size">${file.size || "Unknown"}</div>
        <div class="file-user">${file.user || "Unknown"}</div>
        <div class="file-date">${file.date?.split("T")[0] || "Unknown"}</div>
        <div class="file-status ${file.status || "pending"}">${file.status || "pending"}</div>
        <div class="file-actions">
          <button class="reprocess-btn">Reprocess</button>
          <button class="download-btn">Download</button>
        </div>
      `;
      filesList.appendChild(row);
    });
  }

  async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const newFile = await res.json();
      uploadedFiles.push(newFile);
      renderFiles(uploadedFiles);
    } catch (err) {
      console.error(err);
      alert("Error uploading file");
    }
  }

  fetchFiles();


  dropzone.addEventListener("click", () => fileInput.click());

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");

    Array.from(e.dataTransfer.files).forEach(file => {
      uploadFile(file);
    });
  });

  fileInput.addEventListener("change", (e) => {
    Array.from(e.target.files).forEach(file => uploadFile(file));
    fileInput.value = "";
  });



  filesList.addEventListener("click", async (e) => {
    const row = e.target.closest(".file-row");
    const fileName = row?.querySelector(".file-name")?.textContent;

    if (e.target.classList.contains("reprocess-btn")) {
      alert(`Reprocessing ${fileName}...`);
    }

    if (e.target.classList.contains("download-btn")) {
      try {
        const res = await fetch(`${API_BASE}download/${fileName}/`, {
          method: "GET",
          credentials:"include",
          headers: { "Authorization": `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Download failed");

        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } catch (err) {
        console.error(err);
        alert(`Failed to download ${fileName}`);
      }
    }
  });
}
