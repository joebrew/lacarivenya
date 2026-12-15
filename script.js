(function () {
  "use strict";

  // Current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sticky header & floating WhatsApp visibility
  const header = document.getElementById("site-header");
  const floatingWa = document.querySelector(".floating-wa");
  const contactSection = document.getElementById("contacte");

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", y > 40);
    }
    if (floatingWa) {
      let inContact = false;
      if (contactSection) {
        const rect = contactSection.getBoundingClientRect();
        inContact = rect.top < window.innerHeight * 0.8;
      }
      floatingWa.classList.toggle("is-visible", y > 420 && !inContact);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation toggle
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function setMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Tancar el menú" : "Obrir el menú");
    mobileMenu.hidden = !open;
    if (header && open) {
      header.classList.add("is-scrolled");
    } else if (header && !open) {
      onScroll();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) {
        setMenuOpen(false);
      }
    });
  }

  // Scroll reveal animations (progressive enhancement)
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealVisibleNow() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        el.classList.add("is-in");
      }
    });
  }

  if ("IntersectionObserver" in window && revealEls.length > 0 && !reducedMotion) {
    document.documentElement.classList.add("has-reveal");
    revealVisibleNow();

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    revealEls.forEach(function (el) {
      if (!el.classList.contains("is-in")) {
        observer.observe(el);
      }
    });

    window.addEventListener("scroll", revealVisibleNow, { passive: true });
    window.addEventListener("hashchange", function () {
      setTimeout(revealVisibleNow, 120);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  // Instagram Carousel controls & drag-to-scroll
  const carousel = document.getElementById("ig-carousel");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");

  if (carousel) {
    const getStep = function () {
      const slide = carousel.querySelector(".ig-slide");
      return slide ? (slide.getBoundingClientRect().width + 16) * 2 : 560;
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        carousel.scrollBy({ left: -getStep(), behavior: "smooth" });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        const atEnd = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 20;
        if (atEnd) {
          carousel.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          carousel.scrollBy({ left: getStep(), behavior: "smooth" });
        }
      });
    }

    // Subtle pointer drag support for desktop mice without blocking clicks
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let dragged = false;

    carousel.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      isDown = true;
      dragged = false;
      startX = e.clientX;
      scrollStart = carousel.scrollLeft;
    });

    window.addEventListener("pointermove", function (e) {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        dragged = true;
        carousel.scrollLeft = scrollStart - dx;
      }
    });

    window.addEventListener("pointerup", function () {
      isDown = false;
    });

    carousel.addEventListener(
      "click",
      function (e) {
        if (dragged) {
          e.preventDefault();
          e.stopPropagation();
          dragged = false;
        }
      },
      true
    );
  }

  // Lightbox for photography
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  let lastFocused = null;

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightboxCaption.textContent = caption || alt || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.removeAttribute("src");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (img) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    const openFromImg = function () {
      openLightbox(img.getAttribute("src"), img.getAttribute("alt"), img.dataset.caption);
    };
    img.addEventListener("click", openFromImg);
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openFromImg();
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeLightbox();
      setMenuOpen(false);
    }
  });

  // Muted looping YouTube Hero Background Controller
  const videoWrap = document.getElementById("hero-video-wrap");
  const videoToggle = document.getElementById("video-toggle");
  const iconPause = videoToggle ? videoToggle.querySelector(".icon-pause") : null;
  const iconPlay = videoToggle ? videoToggle.querySelector(".icon-play") : null;
  const toggleLabel = videoToggle ? videoToggle.querySelector(".video-toggle-label") : null;

  let ytPlayer = null;
  let isPausedByUser = reducedMotion;

  function updateToggleUI(paused) {
    if (!videoToggle) return;
    if (iconPause) iconPause.hidden = paused;
    if (iconPlay) iconPlay.hidden = !paused;
    if (toggleLabel) {
      toggleLabel.textContent = paused ? "Reproduir vídeo" : "Pausar vídeo";
    }
    videoToggle.setAttribute(
      "aria-label",
      paused ? "Reproduir el vídeo de fons" : "Pausar el vídeo de fons"
    );
  }

  updateToggleUI(isPausedByUser);

  window.onYouTubeIframeAPIReady = function () {
    const mountEl = document.getElementById("hero-yt-player");
    if (!mountEl || !window.YT || !window.YT.Player) return;

    const playerVars = {
      autoplay: isPausedByUser ? 0 : 1,
      mute: 1,
      loop: 1,
      playlist: "cx0V2SMAwgE",
      controls: 0,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
    };

    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new window.YT.Player("hero-yt-player", {
      videoId: "cx0V2SMAwgE",
      playerVars: playerVars,
      events: {
        onReady: function (event) {
          const iframe = event.target.getIframe();
          if (iframe) {
            iframe.classList.add("hero-video-iframe");
            iframe.setAttribute("title", "Ramat d'ovelles de La Carivenya");
            iframe.setAttribute("tabindex", "-1");
            iframe.setAttribute("aria-hidden", "true");
          }
          event.target.mute();
          if (isPausedByUser) {
            event.target.pauseVideo();
          } else {
            event.target.playVideo();
          }
        },
        onStateChange: function (event) {
          if (event.data === window.YT.PlayerState.PLAYING) {
            event.target.mute();
            if (videoWrap && !isPausedByUser) {
              // Wait briefly so YouTube's initial center overlay fades before revealing video
              setTimeout(function () {
                if (!isPausedByUser && videoWrap) {
                  videoWrap.classList.add("is-playing");
                }
              }, 1400);
            }
          } else if (event.data === window.YT.PlayerState.ENDED) {
            event.target.seekTo(0);
            event.target.mute();
            event.target.playVideo();
          }
        },
      },
    });
  };

  if (videoToggle) {
    videoToggle.addEventListener("click", function () {
      isPausedByUser = !isPausedByUser;
      updateToggleUI(isPausedByUser);

      if (ytPlayer && typeof ytPlayer.pauseVideo === "function") {
        if (isPausedByUser) {
          ytPlayer.pauseVideo();
          if (videoWrap) videoWrap.classList.remove("is-playing");
        } else {
          ytPlayer.mute();
          ytPlayer.playVideo();
          if (videoWrap) videoWrap.classList.add("is-playing");
        }
      }
    });
  }

  // Load YouTube IFrame API asynchronously
  const ytScript = document.createElement("script");
  ytScript.src = "https://www.youtube.com/iframe_api";
  ytScript.async = true;
  document.head.appendChild(ytScript);
})();
