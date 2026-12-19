/* =========================================================
   Editorial Minimalist Portfolio — Interactions
   Pure JavaScript (Vanilla), Zero External Dependencies
   ========================================================= */

   (() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  
    /* 1. Mode Terang / Gelap (disimpan di localStorage) */
    const root = document.documentElement;
    const themeToggle = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("nf-theme");
    const initialTheme =
      savedTheme ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  
    root.setAttribute("data-theme", initialTheme);
  
    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("nf-theme", next);
      });
    }
  
    /* 2. Hero Mask Reveal saat halaman siap */
    requestAnimationFrame(() => {
      document.body.classList.add("is-ready");
    });
  
    /* 3. Scroll Progress Bar */
    const scrollProgress = document.getElementById("scrollProgress");
    const updateScrollProgress = () => {
      if (!scrollProgress) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();
  
    /* 4. Navigasi Mobile & Sliding Nav Indicator */
    const menuToggle = document.getElementById("menuToggle");
    const navLinksWrap = document.getElementById("navLinks");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const navIndicator = document.getElementById("navIndicator");
    const sections = Array.from(document.querySelectorAll("main section[id]"));
  
    const moveNavIndicator = (activeLink) => {
      if (!navIndicator || !activeLink) return;
      if (window.innerWidth <= 760) {
        navIndicator.style.opacity = "0";
        return;
      }
      navIndicator.style.opacity = "1";
      navIndicator.style.width = `${activeLink.offsetWidth}px`;
      navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    };
  
    const setActiveNav = (id) => {
      let targetLink = null;
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("is-active", isMatch);
        if (isMatch) targetLink = link;
      });
      moveNavIndicator(targetLink);
    };
  
    if (menuToggle && navLinksWrap) {
      menuToggle.addEventListener("click", () => {
        const isOpen = navLinksWrap.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
      });
  
      navLinks.forEach((link) => {
        link.addEventListener("click", () => {
          navLinksWrap.classList.remove("is-open");
          menuToggle.setAttribute("aria-expanded", "false");
          const targetId = link.getAttribute("href")?.slice(1);
          if (targetId) setActiveNav(targetId);
        });
      });
    }
  
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0.1, 0.35, 0.6] }
    );
  
    sections.forEach((section) => sectionObserver.observe(section));
    moveNavIndicator(document.querySelector(".nav-link.is-active"));
  
    /* 5. Staggered Scroll Reveal + Skill Bar scaleX */
    const revealItems = Array.from(document.querySelectorAll(".reveal"));
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
  
    revealItems.forEach((item) => revealObserver.observe(item));
  
    /* 6. Sliding Filter Indicator & Filter Proyek */
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
    const filterIndicator = document.getElementById("filterIndicator");
    const projectWraps = Array.from(document.querySelectorAll(".project-wrap"));
  
    const moveFilterIndicator = (activeBtn) => {
      if (!filterIndicator || !activeBtn) return;
      filterIndicator.style.width = `${activeBtn.offsetWidth}px`;
      filterIndicator.style.height = `${activeBtn.offsetHeight}px`;
      filterIndicator.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
    };
  
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
  
        filterButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-selected", String(active));
        });
        moveFilterIndicator(btn);
  
        let visibleIndex = 0;
        projectWraps.forEach((card) => {
          const matches = filter === "semua" || card.dataset.category === filter;
          if (matches) {
            card.classList.remove("is-hidden");
            card.style.setProperty("--stagger", `${visibleIndex * 70}ms`);
            card.classList.remove("is-visible");
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                card.classList.add("is-visible");
              });
            });
            visibleIndex += 1;
          } else {
            card.classList.add("is-hidden");
          }
        });
      });
    });
  
    moveFilterIndicator(document.querySelector(".filter-btn.is-active"));
  
    window.addEventListener("resize", () => {
      moveNavIndicator(document.querySelector(".nav-link.is-active"));
      moveFilterIndicator(document.querySelector(".filter-btn.is-active"));
    });
  
    /* 7. Efek 3D Tilt & Soft Glare pada Kartu */
    if (finePointer && !reducedMotion) {
      document.querySelectorAll("[data-tilt]").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const rotateY = (px - 0.5) * 8;
          const rotateX = (0.5 - py) * 8;
  
          card.classList.add("is-tilting");
          card.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
          card.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
          card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        });
  
        card.addEventListener("pointerleave", () => {
          card.classList.remove("is-tilting");
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      });
  
      /* 8. Magnetic CTA Buttons */
      document.querySelectorAll("[data-magnetic]").forEach((btn) => {
        btn.addEventListener("pointermove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
          const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
  
        btn.addEventListener("pointerleave", () => {
          btn.style.transform = "translate3d(0, 0, 0)";
        });
      });
    }
  
    /* 9. Modal Detail Proyek */
    const PROJECT_DETAILS = {
      portofolio: {
        category: "01 / WEB",
        title: "Website Portofolio Editorial",
        desc: "Proyek portofolio pribadi Nailatul Farokhah yang dirancang ringan, bersih, dan responsif dengan struktur tiga file terpisah di Visual Studio Code.",
        points: [
          "Mode terang/gelap yang tersimpan otomatis di browser menggunakan localStorage.",
          "Navigasi dan filter proyek dengan indikator geser dinamis.",
          "Animasi halus berbasis CSS transform dan IntersectionObserver agar tetap ringan."
        ],
        tags: ["HTML5", "CSS3", "JavaScript", "Responsif"]
      },
      kuis: {
        category: "02 / AKADEMIK",
        title: "Simulasi Kuis Cerdas Cermat",
        desc: "Rancangan aplikasi latihan kuis di browser yang terinspirasi dari pengalaman mengikuti kompetisi Cerdas Cermat.",
        points: [
          "Pengaturan timer hitung mundur sederhana untuk melatih kecepatan menjawab.",
          "Perhitungan skor otomatis dan ringkasan jawaban di akhir sesi.",
          "Struktur soal berbasis array JavaScript agar mudah ditambah."
        ],
        tags: ["JavaScript", "DOM", "Logika Waktu", "Edukasi"]
      },
      algoritma: {
        category: "03 / LOGIKA",
        title: "Visualisasi Pencarian & Pengurutan",
        desc: "Alat bantu belajar visual untuk mengamati langkah-langkah dasar algoritma pencarian dan pengurutan data.",
        points: [
          "Menampilkan perbandingan elemen secara bertahap agar alur logika mudah diikuti.",
          "Kontrol langkah sederhana untuk berpindah antar iterasi.",
          "Cocok sebagai pendamping catatan praktikum Ilmu Komputer."
        ],
        tags: ["Algoritma", "Struktur Data", "HTML", "CSS"]
      },
      arsip: {
        category: "04 / WEB",
        title: "Arsip Ringkasan Materi Kuliah",
        desc: "Halaman katalog ringan untuk mengelompokkan rangkuman materi Ilmu Komputer berdasarkan mata kuliah atau topik.",
        points: [
          "Tata letak grid yang menyesuaikan layar laptop maupun ponsel.",
          "Filter kategori agar ringkasan lebih cepat ditemukan saat persiapan ujian.",
          "Fokus pada keterbacaan tipografi dengan kontras warna nyaman."
        ],
        tags: ["CSS Grid", "Tipografi", "UI Minimalis"]
      }
    };
  
    const modal = document.getElementById("projectModal");
    const modalClose = document.getElementById("modalClose");
    const modalCategory = document.getElementById("modalCategory");
    const modalTitle = document.getElementById("modalTitle");
    const modalDesc = document.getElementById("modalDesc");
    const modalDetails = document.getElementById("modalDetails");
    const modalTags = document.getElementById("modalTags");
  
    document.querySelectorAll(".project-open").forEach((btn) => {
      btn.addEventListener("click", () => {
        const data = PROJECT_DETAILS[btn.dataset.project];
        if (!data || !modal) return;
  
        modalCategory.textContent = data.category;
        modalTitle.textContent = data.title;
        modalDesc.textContent = data.desc;
  
        modalDetails.innerHTML = "";
        data.points.forEach((point) => {
          const li = document.createElement("li");
          li.textContent = point;
          modalDetails.appendChild(li);
        });
  
        modalTags.innerHTML = "";
        data.tags.forEach((tag) => {
          const span = document.createElement("span");
          span.className = "chip";
          span.textContent = tag;
          modalTags.appendChild(span);
        });
  
        modal.showModal();
      });
    });
  
    if (modal && modalClose) {
      modalClose.addEventListener("click", () => modal.close());
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.close();
      });
    }
  
    /* 10. Salin Email */
    const copyEmailBtn = document.getElementById("copyEmailBtn");
    const emailValue = document.getElementById("emailValue");
  
    if (copyEmailBtn && emailValue) {
      copyEmailBtn.addEventListener("click", async () => {
        const text = emailValue.textContent.trim();
        try {
          await navigator.clipboard.writeText(text);
          copyEmailBtn.textContent = "Tersalin!";
        } catch {
          const temp = document.createElement("textarea");
          temp.value = text;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          temp.remove();
          copyEmailBtn.textContent = "Tersalin!";
        }
        setTimeout(() => {
          copyEmailBtn.textContent = "Salin";
        }, 1800);
      });
    }
  
    /* 11. Validasi Form Kontak (Sisi Klien) */
    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");
  
    if (contactForm && formStatus) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = contactForm.senderName.value.trim();
        const message = contactForm.senderMessage.value.trim();
  
        if (!name || !message) {
          formStatus.textContent = "Mohon lengkapi nama dan pesan terlebih dahulu.";
          formStatus.classList.add("is-error");
          return;
        }
  
        formStatus.classList.remove("is-error");
        formStatus.textContent = `Terima kasih, ${name}. Form tervalidasi—untuk pengiriman sungguhan, hubungkan ke layanan form atau kirim pesan langsung lewat Instagram.`;
        contactForm.reset();
      });
    }
  })();