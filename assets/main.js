(() => {
  const de = document.documentElement.lang === "de";
  // Phone menu. Without JavaScript the links simply stay visible.
  const menuButton = document.querySelector(".menu-button");
  const menu = document.getElementById("menu");
  if (menuButton && menu) {
    document.documentElement.classList.add("js");
    const set = (open) => {
      menu.classList.toggle("open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.textContent = open ? (de ? "Schließen" : "Close") : de ? "Menü" : "Menu";
    };
    menuButton.addEventListener("click", () => set(!menu.classList.contains("open")));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("open")) { set(false); menuButton.focus(); }
    });
    addEventListener("pageshow", () => set(false));
  }

  // Her line, played as its beat: a low soft note for a light syllable, a higher one for a stress.
  // Sound only on a press.
  const hear = document.querySelector(".hear");
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (hear && Audio) {
    hear.hidden = false;
    let audio;
    hear.addEventListener("click", () => {
      audio = audio || new Audio();
      audio.resume();
      hear.disabled = true;
      let at = 0.08;
      document.querySelectorAll(".verse .syl").forEach((syl) => {
        const up = syl.classList.contains("up");
        const length = up ? 0.34 : 0.2;
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + at;
        tone.type = "triangle";
        tone.frequency.value = up ? 392 : 294;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(up ? 0.22 : 0.09, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
        tone.connect(gain).connect(audio.destination);
        tone.start(start);
        tone.stop(start + length);
        setTimeout(() => syl.classList.add("lit"), at * 1000);
        setTimeout(() => syl.classList.remove("lit"), (at + length) * 1000);
        at += length + 0.04;
      });
      setTimeout(() => (hear.disabled = false), at * 1000);
    });
  }

  const gaId = document.body.dataset.ga4;
  const track = (name) => window.gtag && window.gtag("event", name);

  function loadAnalytics() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", gaId);
    const s = document.createElement("script");
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
    document.head.append(s);
  }

  const reset = document.querySelector("[data-reset-analytics]");
  if (reset) reset.addEventListener("click", () => { localStorage.removeItem("analytics"); location.reload(); });

  // Analytics only after a yes.
  if (gaId) {
    const choice = localStorage.getItem("analytics");
    if (choice === "yes") loadAnalytics();
    else if (!choice) {
      const box = document.createElement("div");
      box.className = "consent";
      const [ask, yes, no] = de
        ? ["Darf diese Website Google Analytics nutzen, um Besuche zu zählen?", "Erlauben", "Ablehnen"]
        : ["May this site use Google Analytics to count visits?", "Allow", "Decline"];
      box.innerHTML = `<p>${ask}</p><button class="button" data-c="yes">${yes}</button><button class="button plain" data-c="no">${no}</button>`;
      box.addEventListener("click", (e) => {
        const c = e.target.dataset.c;
        if (!c) return;
        localStorage.setItem("analytics", c);
        box.remove();
        if (c === "yes") loadAnalytics();
      });
      document.body.append(box);
    }
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a) return;
      if (a.pathname === "/work-with-me/" && a.host === location.host) track("write_click");
      if (a.href.includes("topmate.io")) track("topmate_click");
      if (a.href.includes("linkedin.com")) track("linkedin_click");
      if (a.protocol === "mailto:") track("email_click");
    });
  }

  const form = document.querySelector(".enquiry");
  if (!form) return;

  const about = new URLSearchParams(location.search).get("about");
  if (about && [...form.about.options].some((o) => o.value === about)) form.about.value = about;

  const status = form.querySelector(".status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "Sending your note…";
    try {
      const res = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new URLSearchParams(new FormData(form)) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      form.reset();
      status.textContent = "Note sent. Sanya replies when there is a fit.";
      track("generate_lead");
    } catch (err) {
      status.textContent = (err instanceof SyntaxError || !err.message ? "Your note was not sent." : err.message) + " What you typed is still here. Please try again, or write to Sanya on LinkedIn.";
    } finally {
      button.disabled = false;
    }
  });
})();
