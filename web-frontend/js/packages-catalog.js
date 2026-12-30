(function () {
  // Disinkronkan langsung dengan data/dummy_paket_wedding.csv
  const PACKAGES = [
    {
      name: "Engagement Package",
      category: "Lamaran",
      group: "lamaran",
      price: "Rp 8.000.000",
      duration: "5 Jam",
      benefits:
        "Dekorasi backdrop, makeup, dokumentasi foto, MC, meja seserahan, dan sound system.",
    },
    {
      name: "Silver Engagement",
      category: "Lamaran",
      group: "lamaran",
      price: "Rp 12.000.000",
      duration: "6 Jam",
      benefits:
        "Dekorasi premium, makeup, dokumentasi foto dan video, MC, meja seserahan, dan katering 100 pax.",
    },
    {
      name: "Intimate Wedding",
      category: "Pernikahan",
      group: "pernikahan",
      price: "Rp 15.000.000",
      duration: "1 Hari",
      benefits:
        "Dekorasi pelaminan, makeup pengantin, busana pengantin, dokumentasi foto, MC, dan katering 100 pax.",
    },
    {
      name: "Akad & Intimate Reception",
      category: "Akad dan Resepsi Intimate",
      group: "adat-resepsi",
      price: "Rp 22.000.000",
      duration: "1 Hari",
      benefits:
        "Dekorasi akad dan pelaminan sederhana, makeup pengantin, busana pengantin, dokumentasi foto, MC, dan katering 150 pax.",
    },
    {
      name: "Silver Wedding",
      category: "Pernikahan",
      group: "pernikahan",
      price: "Rp 25.000.000",
      duration: "1 Hari",
      benefits:
        "Dekorasi pelaminan, makeup pengantin, busana pengantin, dokumentasi foto dan video, MC, sound system, dan katering 200 pax.",
    },
    {
      name: "Wedding Reception",
      category: "Resepsi Pernikahan",
      group: "adat-resepsi",
      price: "Rp 35.000.000",
      duration: "1 Hari",
      benefits:
        "Dekorasi gedung dan pelaminan, makeup pengantin, dokumentasi foto dan video, MC, sound system, dan katering 300 pax.",
    },
    {
      name: "Gold Wedding",
      category: "Pernikahan",
      group: "pernikahan",
      price: "Rp 40.000.000",
      duration: "1 Hari",
      benefits:
        "Dekorasi premium, makeup pengantin, busana pengantin, dokumentasi foto dan video, MC, sound system, katering 400 pax, dan wedding organizer.",
    },
    {
      name: "Traditional Wedding",
      category: "Pernikahan Adat",
      group: "adat-resepsi",
      price: "Rp 50.000.000",
      duration: "1 Hari",
      benefits:
        "Dekorasi adat, busana pengantin adat, makeup, dokumentasi foto dan video, MC, sound system, dan koordinasi prosesi adat.",
    },
    {
      name: "Platinum Wedding",
      category: "Pernikahan",
      group: "pernikahan",
      price: "Rp 65.000.000",
      duration: "1 Hari",
      benefits:
        "Dekorasi eksklusif, makeup pengantin dan keluarga, busana pengantin, dokumentasi cinematic, MC, entertainment, katering 600 pax, dan wedding organizer.",
    },
    {
      name: "Full Wedding Service",
      category: "Pernikahan",
      group: "pernikahan",
      price: "Rp 85.000.000",
      duration: "2 Hari",
      benefits:
        "Wedding planner, dekorasi akad dan resepsi, makeup pengantin dan keluarga, busana pengantin, dokumentasi foto dan cinematic video, MC, entertainment, sound system, dan katering 700 pax.",
    },
  ];

  function createPackageCard(pkg) {
    const card = document.createElement("article");
    card.className = "pkg-card";

    const top = document.createElement("div");

    const metaRow = document.createElement("div");
    metaRow.className = "pkg-meta";

    const catEl = document.createElement("span");
    catEl.className = "pkg-category";
    catEl.textContent = pkg.category;

    metaRow.appendChild(catEl);

    const title = document.createElement("h3");
    title.className = "pkg-title";
    title.textContent = pkg.name;

    const price = document.createElement("p");
    price.className = "pkg-price";
    price.textContent = pkg.price;

    const benefit = document.createElement("p");
    benefit.className = "pkg-benefit";
    benefit.textContent = pkg.benefits;

    top.appendChild(metaRow);
    top.appendChild(title);
    top.appendChild(price);
    top.appendChild(benefit);

    const footer = document.createElement("div");
    footer.className = "pkg-footer";

    const selectBtn = document.createElement("button");
    selectBtn.type = "button";
    selectBtn.className = "pkg-book-link";
    selectBtn.innerHTML =
      'Pilih Paket <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>';
    selectBtn.addEventListener("click", function () {
      const promptText =
        "Halo Kak, saya tertarik dengan paket " +
        pkg.name +
        " (" +
        pkg.price +
        "). Boleh info detail fasilitasnya dan cek tanggal acara yang masih tersedia?";

      if (window.LarasJiwaChat && typeof window.LarasJiwaChat.open === "function") {
        window.LarasJiwaChat.open(promptText);
      }
    });

    footer.appendChild(selectBtn);

    card.appendChild(top);
    card.appendChild(footer);
    return card;
  }

  function initPackagesCatalog() {
    const grid = document.getElementById("pkgCatalogGrid");
    const filterButtons = Array.from(document.querySelectorAll("[data-pkg-filter]"));
    if (!grid) return;

    function render(filterKey) {
      grid.innerHTML = "";
      const list =
        filterKey === "all"
          ? PACKAGES
          : PACKAGES.filter(function (item) {
              return item.group === filterKey;
            });

      list.forEach(function (pkg) {
        grid.appendChild(createPackageCard(pkg));
      });
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.dataset.pkgFilter || "all";
        filterButtons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        render(key);
      });
    });

    render("all");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPackagesCatalog);
  } else {
    initPackagesCatalog();
  }
})();
