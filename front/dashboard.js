
function initDashboard() {
  console.log("initDashboard ran");
  const API_BASE = "http://127.0.0.1:8000/api/dashboard/";
  const token = localStorage.getItem("access");

  const headers = token ? { "Authorization": `Bearer ${token}` } : {};

  async function fetchStats() {
    try {
      const res = await fetch(API_BASE + "stats/", { headers });
      if (!res.ok) {
        console.warn("Failed to fetch stats", res.status);
        return;
      }
      const data = await res.json();
      document.getElementById('stat-uploads').textContent = data.uploads.number;
      document.getElementById('stat-uploads-updated').textContent = "Updated: " + data.uploads.updated;

      document.getElementById('stat-online').textContent = data.online.number;
      document.getElementById('stat-online-updated').textContent = "Updated: " + data.online.updated;

      document.getElementById('stat-searches').textContent = data.searches.number;
      document.getElementById('stat-searches-updated').textContent = "Updated: " + data.searches.updated;

      document.getElementById('stat-success-rate').textContent = data.successRate.number;
      document.getElementById('stat-success-updated').textContent = "Updated: " + data.successRate.updated;
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  }

  async function fetchUsers() {
    try {
      const res = await fetch(API_BASE + "users/", { headers });
      if (!res.ok) {
        console.warn("Failed to fetch users", res.status);
        return;
      }
      const users = await res.json();
      const tbody = document.getElementById('users-table-body');
      tbody.innerHTML = "";
      users.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${u.user}</td><td>${u.lastActive}</td>`;
        tbody.appendChild(tr);
      });
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  }

  async function fetchSearches() {
    try {
      const res = await fetch(API_BASE + "searches/", { headers });
      if (!res.ok) {
        console.warn("Failed to fetch searches", res.status);
        return;
      }
      const logs = await res.json();
      const tbody = document.getElementById('searches-table-body');
      tbody.innerHTML = "";
      logs.forEach(l => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${l.user}</td><td>${l.search}</td><td>${l.status}</td>`;
        tbody.appendChild(tr);
      });
    } catch (err) {
      console.error("Error fetching searches:", err);
    }
  }

  async function fetchActivityAndRenderChart() {
    try {
      const res = await fetch(API_BASE + "activity/", { headers });
      if (!res.ok) {
        console.warn("Failed to fetch activity", res.status);
        return;
      }
      const payload = await res.json();
      const canvas = document.getElementById('activityChart');
      if (!canvas) return;


      if (window._dashboardChart) {
        window._dashboardChart.destroy();
      }

      const ctx = canvas.getContext('2d');
      window._dashboardChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: payload.labels,
          datasets: [
            {
              label: 'Uploads',
              data: payload.uploads,
              fill: false,
              tension: 0.4
            },
            {
              label: 'Online Users',
              data: payload.online,
              fill: false,
              tension: 0.4
            },
            {
              label: 'Searches',
              data: payload.searches,
              fill: false,
              tension: 0.4
            },
          ]
        },
        options: { responsive: true, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } }
      });
    } catch (err) {
      console.error("Error fetching activity:", err);
    }
  }

  fetchStats();
  fetchUsers();
  fetchSearches();
  fetchActivityAndRenderChart();

  setInterval(fetchStats, 60 * 1000);
}
