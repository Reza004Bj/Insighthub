function initSearch() {
  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  const filterOwner = document.getElementById("filter-owner");
  const filterStart = document.getElementById("filter-start");
  const filterEnd = document.getElementById("filter-end");
  const resultsBox = document.getElementById("search-results");
  const sortSelect = document.getElementById("sort-select");

  let documents = [];
  let keyword = searchInput.value.trim();

  async function fetchDocuments() {
  if (!keyword || keyword.trim() === "") {
    console.log("Keyword is empty → skipping fetch");
    return;
  }

  try {
    const token = localStorage.getItem("access");
    const url = `http://127.0.0.1:8000/api/search/?q=${encodeURIComponent(keyword)}`;
    console.log("Fetching:", url);

    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) throw new Error("Failed to fetch documents");

    const data = await response.json();
    console.log("API data:", data);

    documents = data.results;
    applySearchAndSort();
  } catch (error) {
    console.error("Error fetching documents:", error);
    resultsBox.innerHTML = `<p class="no-results">Unable to load documents</p>`;
  }
}
  function highlightText(text, keyword) {
    if (!keyword) return text;
    const regex = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, "gi");
    return text.replace(regex, `<span class="highlight">$1</span>`);
  }

  function getMatchingParagraph(content, keyword) {
    if (!content) return "";
    const paragraphs = content.split("\n\n");
    if (!keyword) return paragraphs[0] || "";

    for (let para of paragraphs) {
      if (para.toLowerCase().includes(keyword.toLowerCase())) {
        return para;
      }
    }
    return paragraphs[0] || "";
  }

  function renderResults(results, keyword) {
    resultsBox.innerHTML = "";

    if (results.length === 0) {
      resultsBox.innerHTML = `<p class="no-results">No results found</p>`;
      return;
    }

    results.forEach(doc => {
      const snippet = getMatchingParagraph(doc.snippet, keyword);
      const item = document.createElement("div");
      item.classList.add("result-item");

      item.innerHTML = `
        <div class="result-title">${highlightText(doc.name, keyword)}</div>
        <div class="result-snippet">${highlightText(snippet, keyword)}</div>
        <div class="result-meta">
          <span class="meta-badge">Owner: ${doc.user}</span>
          <span class="meta-badge">Date: ${doc.date}</span>
        </div>
      `;

      item.addEventListener("click", () => {
        window.open(doc.file, "_blank");
      });

      resultsBox.appendChild(item);
    });
  }

  function applySearchAndSort() {
  const keyword = searchInput.value.trim();
  const ownerFilter = filterOwner.value.trim().toLowerCase();
  const startDate = filterStart.value;
  const endDate = filterEnd.value;
  const sortValue = sortSelect.value;

  function computeRelevance(doc, keyword) {
    if (!keyword) return 0;
    let score = 0;

    if (doc.name && doc.name.toLowerCase().includes(keyword.toLowerCase())) {
      score += 10;
    }
    if (doc.snippet) {
      const count = (doc.snippet.toLowerCase().match(new RegExp(keyword.toLowerCase(), 'g')) || []).length;
      score += count;
    }
    console.log(`${doc.name}, Filtered: ${score}`);
    return score;
  }

  let filtered = documents.filter(doc => {
    let matchKeyword = keyword
      ? (doc.name && doc.name.toLowerCase().includes(keyword.toLowerCase())) ||
        (doc.snippet && doc.snippet.toLowerCase().includes(keyword.toLowerCase()))
      : true;

    let matchOwner = ownerFilter
      ? doc.uploaded_by.toLowerCase().includes(ownerFilter)
      : true;

    let matchDate = true;
    if (startDate && new Date(doc.uploaded_at) < new Date(startDate)) matchDate = false;
    if (endDate && new Date(doc.uploaded_ay) > new Date(endDate)) matchDate = false;

    return matchKeyword && matchOwner && matchDate;
  });

  filtered = filtered.map(doc => ({ ...doc, relevance: computeRelevance(doc, keyword) }));

  filtered.sort((a, b) => {
    if (b.relevance !== a.relevance) return b.relevance - a.relevance;

    if (sortValue === "title") return a.name.localeCompare(b.name);
    if (sortValue === "date-newest") return new Date(b.uploaded_at) - new Date(a.uploaded_at);
    if (sortValue === "date-oldest") return new Date(a.uploaded_at) - new Date(b.uploaded_at);

    return 0;
  });

  renderResults(filtered, keyword);
  console.log("Filtered:", filtered);
}

  searchBtn.addEventListener("click", () => {
    keyword = searchInput.value.trim();
    fetchDocuments();
    });

  sortSelect.addEventListener("change", applySearchAndSort);
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchBtn.click();
  });

  fetchDocuments();
}
