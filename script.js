(() => {
  // 1. Dark / Light Theme Toggle (defaults to dark mode like the reference site)
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");
  const iconSun = document.getElementById("icon-sun");
  const iconMoon = document.getElementById("icon-moon");

  function syncThemeIcons() {
    const isDark = htmlEl.classList.contains("dark");
    if (iconSun && iconMoon) {
      iconSun.classList.toggle("hidden", !isDark);
      iconMoon.classList.toggle("hidden", isDark);
    }
  }

  const savedTheme = localStorage.getItem("wedding-theme");
  if (savedTheme === "light") {
    htmlEl.classList.remove("dark");
  } else {
    htmlEl.classList.add("dark");
  }
  syncThemeIcons();

  themeToggleBtn?.addEventListener("click", () => {
    htmlEl.classList.toggle("dark");
    const isDark = htmlEl.classList.contains("dark");
    localStorage.setItem("wedding-theme", isDark ? "dark" : "light");
    syncThemeIcons();
  });

  // 2. Mobile Navigation Drawer
  const menuToggleBtn = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const iconMenu = document.getElementById("icon-menu");
  const iconClose = document.getElementById("icon-close");

  function setMenuOpen(open) {
    if (!mobileMenu || !menuToggleBtn) return;
    mobileMenu.classList.toggle("hidden", !open);
    menuToggleBtn.setAttribute("aria-expanded", String(open));
    iconMenu?.classList.toggle("hidden", open);
    iconClose?.classList.toggle("hidden", !open);
  }

  menuToggleBtn?.addEventListener("click", () => {
    const isOpen = menuToggleBtn.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  // 3. Live Countdown Timer
  const targetDate = new Date("2027-01-31T10:00:00+05:30").getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(minutes);
    if (cdSeconds) cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 4. Scroll-Reveal Animations
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 5. Gallery Lightbox Modal
  const galleryButtons = Array.from(document.querySelectorAll(".gallery-item"));
  const galleryImages = galleryButtons.map((btn) => {
    const img = btn.querySelector("img");
    return {
      src: img?.getAttribute("src") || "",
      alt: img?.getAttribute("alt") || "",
    };
  });

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let currentIndex = 0;

  function showLightboxImage(index) {
    if (!lightboxImg || galleryImages.length === 0) return;
    currentIndex = (index + galleryImages.length) % galleryImages.length;
    lightboxImg.src = galleryImages[currentIndex].src;
    lightboxImg.alt = galleryImages[currentIndex].alt;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    showLightboxImage(index);
    lightbox.classList.remove("hidden");
    lightbox.classList.add("flex");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add("hidden");
    lightbox.classList.remove("flex");
    document.body.style.overflow = "";
  }

  galleryButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => openLightbox(index));
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () =>
    showLightboxImage(currentIndex - 1)
  );
  lightboxNext?.addEventListener("click", () =>
    showLightboxImage(currentIndex + 1)
  );

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.classList.contains("hidden")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightboxImage(currentIndex - 1);
    if (e.key === "ArrowRight") showLightboxImage(currentIndex + 1);
  });

  // 6. Combined RSVP & Guest Wishes Form (Client-Side State)
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpConfirmation = document.getElementById("rsvp-confirmation");
  const rsvpThanksHeading = document.getElementById("rsvp-thanks-heading");
  const rsvpThanksBody = document.getElementById("rsvp-thanks-body");
  const rsvpReset = document.getElementById("rsvp-reset");
  const attendYes = document.getElementById("attend-yes");
  const attendNo = document.getElementById("attend-no");
  const wishesGrid = document.getElementById("wishes-grid");
  let isAttending = true;

  function setAttending(yes) {
    isAttending = yes;
    if (!attendYes || !attendNo) return;
    if (yes) {
      attendYes.className =
        "rounded-xl border border-gold bg-gold/15 px-4 py-3 text-sm font-medium text-foreground transition-all";
      attendNo.className =
        "rounded-xl border border-gold/25 px-4 py-3 text-sm font-medium text-muted-foreground transition-all hover:border-gold/50";
    } else {
      attendNo.className =
        "rounded-xl border border-gold bg-gold/15 px-4 py-3 text-sm font-medium text-foreground transition-all";
      attendYes.className =
        "rounded-xl border border-gold/25 px-4 py-3 text-sm font-medium text-muted-foreground transition-all hover:border-gold/50";
    }
  }

  function prependWishCard(author, message) {
    if (!wishesGrid || !author || !message) return;

    const figure = document.createElement("figure");
    figure.className = "glass rounded-2xl p-6";

    const quoteIcon = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg"
    );
    quoteIcon.setAttribute("class", "text-gold/50");
    quoteIcon.setAttribute("width", "20");
    quoteIcon.setAttribute("height", "20");
    quoteIcon.setAttribute("viewBox", "0 0 24 24");
    quoteIcon.setAttribute("fill", "none");
    quoteIcon.setAttribute("stroke", "currentColor");
    quoteIcon.setAttribute("stroke-width", "2");
    quoteIcon.setAttribute("stroke-linecap", "round");
    quoteIcon.setAttribute("stroke-linejoin", "round");
    quoteIcon.innerHTML =
      '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>';

    const blockquote = document.createElement("blockquote");
    blockquote.className =
      "mt-3 text-sm font-light leading-relaxed text-foreground/90";
    blockquote.textContent = message;

    const figcaption = document.createElement("figcaption");
    figcaption.className =
      "mt-4 text-xs font-medium uppercase tracking-[0.2em] text-gold";
    figcaption.textContent = author;

    figure.appendChild(quoteIcon);
    figure.appendChild(blockquote);
    figure.appendChild(figcaption);

    wishesGrid.prepend(figure);
  }

  attendYes?.addEventListener("click", () => setAttending(true));
  attendNo?.addEventListener("click", () => setAttending(false));

  rsvpForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("rsvp-name");
    const wishInput = document.getElementById("rsvp-wish");
    const guestName = nameInput?.value.trim() || "Friend";
    const wishMessage = wishInput?.value.trim() || "";

    if (wishMessage) {
      prependWishCard(guestName, wishMessage);
    }

    if (rsvpThanksHeading) {
      rsvpThanksHeading.textContent = `Thank you, ${guestName}!`;
    }
    if (rsvpThanksBody) {
      rsvpThanksBody.textContent = isAttending
        ? "We are overjoyed that you will be celebrating with us. See you there!"
        : "We will miss you dearly, but thank you for letting us know.";
    }

    rsvpForm.classList.add("hidden");
    rsvpConfirmation?.classList.remove("hidden");
  });

  rsvpReset?.addEventListener("click", () => {
    rsvpForm?.reset();
    setAttending(true);
    rsvpConfirmation?.classList.add("hidden");
    rsvpForm?.classList.remove("hidden");
  });

  // 8. Background Music Player
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const iconMusicOn = document.getElementById("icon-music-on");
  const iconMusicOff = document.getElementById("icon-music-off");
  let userMuted = false;

  if (bgMusic) {
    bgMusic.volume = 0.45;
  }

  function syncMusicIcons(isPlaying) {
    iconMusicOn?.classList.toggle("hidden", !isPlaying);
    iconMusicOff?.classList.toggle("hidden", isPlaying);
    musicToggle?.classList.toggle("animate-pulse", isPlaying);
  }

  async function tryPlayMusic() {
    if (!bgMusic || userMuted) return;
    try {
      await bgMusic.play();
      syncMusicIcons(true);
    } catch {
      syncMusicIcons(false);
    }
  }

  musicToggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!bgMusic) return;
    if (bgMusic.paused) {
      userMuted = false;
      tryPlayMusic();
    } else {
      userMuted = true;
      bgMusic.pause();
      syncMusicIcons(false);
    }
  });

  // Try autoplay, and fall back to starting on first user gesture
  tryPlayMusic();
  const startOnGesture = () => {
    if (!userMuted && bgMusic && bgMusic.paused) {
      tryPlayMusic();
    }
    if (bgMusic && !bgMusic.paused) {
      document.removeEventListener("click", startOnGesture);
      document.removeEventListener("touchstart", startOnGesture);
      document.removeEventListener("keydown", startOnGesture);
    }
  };
  document.addEventListener("click", startOnGesture);
  document.addEventListener("touchstart", startOnGesture, { passive: true });
  document.addEventListener("keydown", startOnGesture);

  // 9. Share Button
  const shareBtn = document.getElementById("share-btn");
  shareBtn?.addEventListener("click", async () => {
    const shareData = {
      title: "Renju & Dilna — Wedding Invitation",
      text: "You are invited to celebrate the wedding of Renju Reghu & Dilna Velayudhan!",
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled share
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        shareBtn.setAttribute("title", "Link copied!");
      } catch {
        // Ignore clipboard errors
      }
    }
  });
})();
