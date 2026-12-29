(function () {
  const THEME_KEY = "lj_theme_mode";

  function initFooterSection() {
    const themeToggle = document.getElementById("footerDarkMode");

    // Inisialisasi tema (default: dark mode seperti pada footer-section.tsx)
    let isDark = true;
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light") isDark = false;
    } catch (_err) {
      // Abaikan jika localStorage tidak tersedia
    }

    function applyTheme(dark) {
      document.documentElement.classList.toggle("is-light", !dark);
      if (themeToggle) {
        themeToggle.checked = dark;
        themeToggle.setAttribute("aria-checked", String(dark));
      }
      try {
        localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
      } catch (_err) {
        // Abaikan jika localStorage tidak tersedia
      }
    }

    applyTheme(isDark);

    if (themeToggle) {
      themeToggle.addEventListener("change", function () {
        applyTheme(Boolean(themeToggle.checked));
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFooterSection);
  } else {
    initFooterSection();
  }
})();
