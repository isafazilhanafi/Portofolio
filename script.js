"use strict";
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");
  $("#year").textContent = new Date().getFullYear();

  // Tema gelap / terang
  const themeBtn = $("#themeBtn");
  const setTheme = (t) => {
    root.dataset.theme = t;
    themeBtn.textContent = t === "dark" ? "Mode terang" : "Mode gelap";
    try { localStorage.setItem("tema", t); } catch {}
  };
  let saved;
  try { saved = localStorage.getItem("tema"); } catch {}
  setTheme(saved === "dark" || saved === "light" ? saved
    : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  themeBtn.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

  // Menu di HP
  const menu = $("#menu"), menuBtn = $("#menuBtn");
  const toggleMenu = (open) => {
    menu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
  };
  menuBtn.addEventListener("click", () => toggleMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", () => toggleMenu(false));

  // Teks mengetik (ubah daftar ini)
  const words = ["desainer web", "kreator multimedia", "pembelajar coding", "Fotografer Pemula"];
  const typing = $("#typing");
  let w = 0, c = words[0].length, del = true;
  const type = () => {
    c += del ? -1 : 1;
    typing.textContent = words[w].slice(0, c);
    let wait = del ? 45 : 90;
    if (!del && c === words[w].length) { del = true; wait = 1800; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; }
    setTimeout(type, wait);
  };
  if (!calm) setTimeout(type, 1800);

  // Animasi muncul saat scroll
  const io = new IntersectionObserver((list) => list.forEach((i) => {
    if (i.isIntersecting) { i.target.classList.add("show"); io.unobserve(i.target); }
  }), { threshold: 0.1 });
  $$(".reveal").forEach((el) => io.observe(el));

  // Garis progres scroll
  addEventListener("scroll", () => {
    const max = root.scrollHeight - innerHeight;
    $("#progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  }, { passive: true });

  // Filter karya dan prestasi (masing-masing bagian terpisah)
  $$(".filters").forEach((bar) => bar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
    bar.parentElement.querySelectorAll("[data-type]").forEach((el) => el.classList.toggle("hidden",
      btn.dataset.filter !== "semua" && el.dataset.type !== btn.dataset.filter));
  }));

  // Cahaya pada kartu karya
  $$(".project").forEach((card) => card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - r.left}px`);
    card.style.setProperty("--y", `${e.clientY - r.top}px`);
  }));

  // Salin email
  const copyBtn = $("#copyBtn");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.email);
      copyBtn.textContent = "Email tersalin";
    } catch {
      copyBtn.textContent = copyBtn.dataset.email;
    }
  });

  // Tampilan pengganti jika foto atau logo belum ada
  $$("img[data-fallback]").forEach((img) => {
    const swap = () => {
      const box = document.createElement("span");
      box.className = `${img.className} fallback`;
      box.textContent = img.dataset.fallback;
      img.replaceWith(box);
    };
    if (img.complete && !img.naturalWidth) swap();
    else img.addEventListener("error", swap, { once: true });
  });

  // Hitung jumlah prestasi dengan animasi
  const total = $("#total"), jumlah = $$(".award").length;
  let n = 0;
  if (calm) total.textContent = jumlah;
  else new IntersectionObserver(([entry], obs) => {
    if (!entry.isIntersecting) return;
    obs.disconnect();
    const tick = setInterval(() => {
      total.textContent = Math.min(++n, jumlah);
      if (n >= jumlah) clearInterval(tick);
    }, 250);
  }).observe(total);

  // Garis riwayat memanjang saat terlihat
  $$(".timeline").forEach((t) => {
    if (calm) return;
    t.style.setProperty("--line", 0);
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) { t.style.setProperty("--line", 1); obs.disconnect(); }
    }).observe(t);
  });

  // Kartu prestasi dan karya miring mengikuti kursor
  if (!calm) $$(".award, .project").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  // Menu aktif dan tombol ke atas
  const spy = new IntersectionObserver((list) => list.forEach((i) => {
    if (i.isIntersecting) $$("#menu a").forEach((a) =>
      a.classList.toggle("active", a.hash === `#${i.target.id}`));
  }), { rootMargin: "-40% 0px -55% 0px" });
  $$("main section").forEach((sec) => spy.observe(sec));
  const topBtn = $("#topBtn");
  topBtn.addEventListener("click", () => scrollTo({ top: 0 }));
  addEventListener("scroll", () => topBtn.classList.toggle("show", scrollY > 600), { passive: true });

  // Lihat bukti sertifikat
  const box = $("#certBox"), certImg = $("#certImg"), certMsg = $("#certMsg");
  certImg.addEventListener("error", () => {
    certImg.hidden = true;
    certMsg.hidden = false;
    certMsg.textContent = `Foto belum ada. Taruh ${certImg.getAttribute("src")} di folder web.`;
  });
  $$("[data-cert]").forEach((btn) => btn.addEventListener("click", () => {
    certImg.hidden = false;
    certMsg.hidden = true;
    certImg.src = btn.dataset.cert;
    box.showModal();
  }));
  $("#certClose").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
})();
