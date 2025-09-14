
const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menu-toggle');
const closeBtn = document.getElementById('close-menu');

menuToggle.addEventListener('click', () => sidebar.classList.add('show'));
closeBtn.addEventListener('click', () => sidebar.classList.remove('show'));


const menuItems = document.querySelectorAll('.menu-item');
const content = document.getElementById('content');

menuItems.forEach(item => {
  item.addEventListener('click', () => {
    // Highlight active menu
    menuItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');

    // Close menu on mobile
    sidebar.classList.remove('show');

    let loaderTimeout;

    // Delay showing loader (500ms)
    loaderTimeout = setTimeout(() => {
      content.innerHTML = '<div class="loader">Loading...</div>';
      content.style.opacity = 0.5;
    }, 500);

    // ----------------------------
    // Load HTML dynamically
    // ----------------------------
    fetch(item.dataset.file)
      .then(res => res.text())
      .then(html => {
        clearTimeout(loaderTimeout);
        content.innerHTML = html;
        content.style.opacity = 0;
        setTimeout(() => content.style.opacity = 1, 50);

        // ----------------------------
        // Load page-specific JS dynamically
        // ----------------------------
        const fileName = item.dataset.file.replace('.html', ''); // e.g., "upload"
        const scriptId = `script-${fileName}`;

        // Remove old script if exists
        const oldScript = document.getElementById(scriptId);
        if (oldScript) oldScript.remove();

        // Create script element
        const script = document.createElement('script');
        script.src = `${fileName}.js`;
        script.id = scriptId;


        script.onload = () => {
          const funcName = 'init' + capitalize(fileName); // e.g., initUpload
          if (typeof window[funcName] === 'function') {
            window[funcName]();
            console.log(`${funcName} ran successfully!`);
          }
        };

        script.onerror = () => console.warn(`${fileName}.js not found`);

        document.body.appendChild(script);

      })
      .catch(err => {
        clearTimeout(loaderTimeout);
        content.innerHTML = '<p>Error loading content.</p>';
        console.error(err);
      });
  });
});


function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const notifBtn = document.getElementById('notif-btn');
const notifDropdown = document.getElementById('notif-dropdown');

notifBtn.addEventListener('click', () => {
  notifDropdown.style.display = notifDropdown.style.display === 'block' ? 'none' : 'block';
});


document.addEventListener('click', (e) => {
  if (!notifBtn.contains(e.target) && !notifDropdown.contains(e.target)) {
    notifDropdown.style.display = 'none';
  }
});


const lightBtn = document.getElementById('light-btn');
const darkBtn = document.getElementById('dark-btn');

function setActiveThemeButton(activeBtn) {
  lightBtn.classList.remove('active-theme');
  darkBtn.classList.remove('active-theme');
  activeBtn.classList.add('active-theme');
}

lightBtn.addEventListener('click', () => {
  document.body.classList.remove('dark');
  setActiveThemeButton(lightBtn);
});

darkBtn.addEventListener('click', () => {
  document.body.classList.add('dark');
  setActiveThemeButton(darkBtn);
});




window.addEventListener('DOMContentLoaded', () => {
  const defaultItem = document.querySelector('.menu-item.active');
  if (defaultItem) defaultItem.click();
});
