(function () {
  const TESTIMONIALS = [
    {
      id: "t1",
      quote:
        "Timnya tenang banget dan cekatan. Orang tua kami merasa sangat terbantu dari pagi sampai resepsi selesai tanpa perlu khawatir hal teknis.",
      name: "Nadia & Fajar",
      role: "Intimate Wedding",
      company: "Surabaya",
      rating: 5,
    },
    {
      id: "t2",
      quote:
        "Awalnya cuma tanya paket lewat chat asisten AI-nya, ternyata langsung ketahuan tanggal kami masih kosong. Koordinasi sampai hari-H super rapi.",
      name: "Dinda & Raka",
      role: "Engagement Package",
      company: "Surabaya",
      rating: 5,
    },
    {
      id: "t3",
      quote:
        "Karena mereka cuma pegang satu acara per hari, kami merasa ditemani penuh. Sempat ada penyesuaian jam di akhir, tapi tetap tertangani rapi.",
      name: "Tari & Bima",
      role: "Full Wedding Organizer",
      company: "Sidoarjo",
      rating: 4,
    },
    {
      id: "t4",
      quote:
        "Technical meeting-nya detail tapi nggak bikin pusing. Semua keluarga inti tahu tugas dan alur prosesi, jadi acara terasa hangat sekali.",
      name: "Sinta & Arya",
      role: "Intimate Wedding",
      company: "Surabaya",
      rating: 5,
    },
    {
      id: "t5",
      quote:
        "Waktu acara lamaran sempat hujan sebentar, tim Laras Jiwa sigap memindahkan alur tamu ke area indoor tanpa ada yang panik.",
      name: "Hana & Gilang",
      role: "Engagement Package",
      company: "Gresik",
      rating: 4,
    },
    {
      id: "t6",
      quote:
        "Dari awal konsultasi hingga pelaminan selesai, komunikasinya sopan, jujur, dan selalu memberi solusi terbaik sesuai budget kami.",
      name: "Maya & Reza",
      role: "Full Wedding Organizer",
      company: "Surabaya",
      rating: 5,
    },
    {
      id: "t7",
      quote:
        "Pengaturan sesi foto keluarga dan akad nikah sangat tertata. Walau jadwal sempat padat, tim menjaga suasana tetap syahdu.",
      name: "Clarissa & Kevin",
      role: "Intimate Wedding",
      company: "Surabaya",
      rating: 4,
    },
    {
      id: "t8",
      quote:
        "Kami berdua kerja di luar kota, tapi persiapan pernikahan di Surabaya tetap lancar karena laporan progres dan koordinasi vendornya rutin.",
      name: "Ayu & Bagas",
      role: "Full Wedding Organizer",
      company: "Sidoarjo",
      rating: 5,
    },
    {
      id: "t9",
      quote:
        "Rundown sangjit dan seserahan berjalan mulus tepat sesuai jadwal yang disepakati keluarga. Sangat merekomendasikan Laras Jiwa!",
      name: "Laras & Dimas",
      role: "Engagement Package",
      company: "Surabaya",
      rating: 5,
    },
  ];

  const COLUMN_SPEEDS = [35000, 42000, 48000];
  const REVERSE_COLUMNS = [false, true, false];

  function nameInitials(name) {
    return name
      .replace(/&/g, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(function (part) {
        return part[0] ? part[0].toUpperCase() : "";
      })
      .join("");
  }

  function nameHue(name) {
    let acc = 0;
    for (let i = 0; i < name.length; i += 1) {
      acc += name.charCodeAt(i);
    }
    // Pertahankan spektrum hangat keemasan / taupe (24..52 deg) agar selaras dengan tema
    return 24 + (acc % 28);
  }

  function createStars(rating) {
    const wrap = document.createElement("div");
    wrap.className = "st-stars";
    wrap.setAttribute("aria-label", rating + " dari 5 bintang");
    for (let i = 0; i < 5; i += 1) {
      const filled = i < rating;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 16 16");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("st-star");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute(
        "d",
        "M8 1.5 9.8 5.2l4.1.6-2.96 2.88.7 4.07L8 10.68l-3.64 1.07.7-4.07L2.1 5.8l4.1-.6z"
      );
      path.setAttribute("fill", filled ? "#c9a468" : "none");
      path.setAttribute("stroke", filled ? "#c9a468" : "rgba(243, 235, 224, 0.28)");
      path.setAttribute("stroke-width", "1.25");
      path.setAttribute("stroke-linejoin", "round");
      svg.appendChild(path);
      wrap.appendChild(svg);
    }
    return wrap;
  }

  function createCard(item) {
    const card = document.createElement("article");
    card.className = "st-card";

    if (typeof item.rating === "number") {
      card.appendChild(createStars(item.rating));
    }

    const quote = document.createElement("p");
    quote.className = "st-quote";
    quote.textContent = "\u201C" + item.quote + "\u201D";
    card.appendChild(quote);

    const author = document.createElement("div");
    author.className = "st-author";

    const avatar = document.createElement("div");
    avatar.className = "st-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.style.backgroundColor = "hsl(" + nameHue(item.name) + ", 34%, 34%)";
    avatar.textContent = nameInitials(item.name);

    const meta = document.createElement("div");
    meta.className = "st-meta";

    const nameEl = document.createElement("p");
    nameEl.className = "st-name";
    nameEl.textContent = item.name;

    const roleEl = document.createElement("p");
    roleEl.className = "st-role";
    roleEl.textContent = item.company ? item.role + " \u00B7 " + item.company : item.role;

    meta.appendChild(nameEl);
    meta.appendChild(roleEl);
    author.appendChild(avatar);
    author.appendChild(meta);
    card.appendChild(author);

    return card;
  }

  function initScrollingTestimonials() {
    const grid = document.getElementById("stWallGrid");
    if (!grid) return;

    const buckets = [[], [], []];
    TESTIMONIALS.forEach(function (item, idx) {
      buckets[idx % 3].push(item);
    });

    grid.innerHTML = "";

    buckets.forEach(function (items, colIndex) {
      const colSlot = document.createElement("div");
      colSlot.className = "st-col-slot st-col-" + colIndex;

      const viewport = document.createElement("div");
      viewport.className = "st-col-viewport";

      const track = document.createElement("div");
      track.className = "st-col-track " + (REVERSE_COLUMNS[colIndex] ? "is-reverse" : "is-forward");
      track.style.animationDuration = (COLUMN_SPEEDS[colIndex] || 38000) + "ms";

      // Duplikasi 2x agar animasi translateY(-50%) looping tanpa putus
      const doubled = items.concat(items);
      doubled.forEach(function (item) {
        track.appendChild(createCard(item));
      });

      viewport.addEventListener("mouseenter", function () {
        track.style.animationPlayState = "paused";
      });
      viewport.addEventListener("mouseleave", function () {
        track.style.animationPlayState = "running";
      });

      viewport.appendChild(track);
      colSlot.appendChild(viewport);
      grid.appendChild(colSlot);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollingTestimonials);
  } else {
    initScrollingTestimonials();
  }
})();
