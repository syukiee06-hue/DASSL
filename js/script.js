"use strict";

document.addEventListener("DOMContentLoaded", () => {
  for (let messageNumber = 1; messageNumber <= 7; messageNumber += 1) {
    console.info(`DASSL site scripts loaded (${messageNumber}/7).`);
  }
  const currentUrl = new URL(window.location.href);
  const pageFilename = currentUrl.pathname.split("/").pop() || "index.html";
  const isHomePage = currentUrl.pathname === "/" || pageFilename === "index.html" || pageFilename === "home.html";
  const createRandomDASSLValue = () => {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  };

  if (isHomePage && currentUrl.search) {
    currentUrl.search = "";
    window.history.replaceState({}, "", `${currentUrl.pathname}${currentUrl.hash}`);
  } else if (!isHomePage) {
    currentUrl.searchParams.set("dassl", createRandomDASSLValue());
    window.history.replaceState({}, "", `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
  }

  const updatePageLink = (link) => {
    const targetUrl = new URL(link.href, currentUrl);
    if (targetUrl.origin !== currentUrl.origin) return;
    const targetPage = targetUrl.pathname.split("/").pop() || "index.html";
    const isHomeTarget = targetUrl.pathname === "/" || targetPage === "index.html" || targetPage === "home.html";

    if (isHomeTarget) {
      targetUrl.search = "";
      link.href = targetUrl.href;
      return;
    }
    if (!targetPage.endsWith(".html")) return;
    if (targetUrl.pathname === currentUrl.pathname && targetUrl.hash) {
      currentUrl.searchParams.forEach((value, key) => {
        if (!targetUrl.searchParams.has(key)) {
          currentUrl.searchParams.getAll(key).forEach((parameterValue) => {
            targetUrl.searchParams.append(key, parameterValue);
          });
        }
      });
      link.href = targetUrl.href;
      return;
    }

    currentUrl.searchParams.forEach((value, key) => {
      if (key !== "dassl" && !targetUrl.searchParams.has(key)) {
        currentUrl.searchParams.getAll(key).forEach((parameterValue) => {
          targetUrl.searchParams.append(key, parameterValue);
        });
      }
    });
    targetUrl.searchParams.set("dassl", createRandomDASSLValue());
    link.href = targetUrl.href;
  };

  document.querySelectorAll("a[href]").forEach((link) => {
    updatePageLink(link);
    link.addEventListener("click", () => updatePageLink(link));
  });

  document.querySelectorAll(".messenger-direct-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const messageInput = form.querySelector(".messenger-direct-input");
      const message = messageInput instanceof HTMLInputElement
        ? messageInput.value.trim()
        : "";
      const messengerUrl = "https://m.me/61572726751216";
      const separator = message ? "?text=" : "";
      window.open(messengerUrl + separator + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      if (messageInput instanceof HTMLInputElement) messageInput.value = "";
    });
  });
  const privacyDialog = document.querySelector("#privacy-policy-dialog");
  if (privacyDialog instanceof HTMLDialogElement) {
    document.querySelectorAll("[data-open-privacy-policy]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!privacyDialog.open) privacyDialog.showModal();
      });
    });

    const dismissalKey = "dassl-privacy-policy-dismissed";
    let dismissedThisSession = false;
    try {
      dismissedThisSession = window.sessionStorage.getItem(dismissalKey) === "true";
    } catch (error) {
      console.warn("Could not read the privacy policy dismissal state.", error);
    }

    privacyDialog.addEventListener("close", () => {
      try {
        window.sessionStorage.setItem(dismissalKey, "true");
      } catch (error) {
        console.warn("Could not save the privacy policy dismissal state.", error);
      }
    });

    if (!dismissedThisSession) privacyDialog.showModal();
  }

  const cookieConsent = document.querySelector("#cookie-consent");
  if (cookieConsent instanceof HTMLElement) {
    const consentKey = "dassl-cookie-consent";
    const status = cookieConsent.querySelector("#cookie-consent-status");
    let consent = null;
    try {
      consent = window.localStorage.getItem(consentKey);
    } catch (error) {
      console.warn("Could not read the cookie consent choice.", error);
    }

    if (consent !== "accepted" && consent !== "declined") cookieConsent.hidden = false;

    cookieConsent.querySelectorAll("[data-cookie-consent]").forEach((button) => {
      button.addEventListener("click", () => {
        const choice = button.getAttribute("data-cookie-consent");
        if (choice !== "accepted" && choice !== "declined") return;
        try {
          window.localStorage.setItem(consentKey, choice);
          cookieConsent.hidden = true;
        } catch (error) {
          console.warn("Could not save the cookie consent choice.", error);
          if (status) status.textContent = "Your choice could not be saved. Please try again.";
        }
      });
    });
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");

  if (menuToggle && navigation) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      navigation.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      navigation.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".primary-nav a").forEach((link) => {
    const linkedPage = new URL(link.href).pathname.split("/").pop() || "index.html";
    if (linkedPage === currentPage) link.setAttribute("aria-current", "page");
  });

  const ageDateLabel = document.querySelector("[data-apo-age-date]");
  const estimatedAgeLabel = document.querySelector("[data-apo-estimated-age]");
  const ageMonthYearFormatter = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    month: "long",
    year: "numeric"
  });
  const ageYearFormatter = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric"
  });

  const updateClock = () => {
    const now = new Date();
    const timeText = new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    }).format(now);
    const dateText = new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(now);

    document.querySelectorAll("[data-ph-time]").forEach((element) => { element.textContent = timeText; });
    document.querySelectorAll("[data-ph-date]").forEach((element) => {
      element.textContent = dateText;
      element.setAttribute("datetime", new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Manila",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(now));
    });
    document.querySelectorAll("[data-year]").forEach((element) => { element.textContent = String(now.getFullYear()); });
    if (ageDateLabel && estimatedAgeLabel) {
      ageDateLabel.textContent = ageMonthYearFormatter.format(now);
      estimatedAgeLabel.textContent = String(Number(ageYearFormatter.format(now)) - 1900);
    }
  };
  updateClock();
  window.setInterval(updateClock, 1000);

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const folderView = document.querySelector("#gallery-folders");
  const albumViews = document.querySelectorAll(".gallery-album-view");
  const albumButtons = document.querySelectorAll("[data-open-album]");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-photo-grid .gallery-item"));

  if (folderView && albumViews.length && albumButtons.length) {
    const showFolders = () => {
      albumViews.forEach((album) => { album.hidden = true; });
      folderView.hidden = false;
      folderView.querySelector("[data-open-album]").focus();
    };

    const showAlbum = (album, moveFocus) => {
      albumViews.forEach((view) => { view.hidden = view !== album; });
      folderView.hidden = true;
      if (moveFocus) album.querySelector("[data-back-to-folders]").focus();
      album.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    albumButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const album = document.getElementById(button.dataset.albumTarget);
        if (!album) return;
        showAlbum(album, true);
      });
    });
    albumViews.forEach((album) => {
      album.querySelectorAll("[data-back-to-folders]").forEach((button) => {
        button.addEventListener("click", showFolders);
      });
    });

    const requestedAlbum = window.location.hash
      ? document.getElementById(window.location.hash.slice(1))
      : null;
    if (requestedAlbum && requestedAlbum.matches(".gallery-album-view")) {
      showAlbum(requestedAlbum, false);
    }
  }

  const lightbox = document.querySelector(".lightbox");
  if (lightbox && galleryItems.length) {
    const lightboxImageLink = lightbox.querySelector(".lightbox-image-link");
    const lightboxImage = lightboxImageLink.querySelector("img");
    const lightboxVideo = lightbox.querySelector("figure video");
    const caption = lightbox.querySelector("figcaption");
    const counter = lightbox.querySelector(".lightbox-count");
    const closeButton = lightbox.querySelector(".lightbox-close");
    let activeItems = galleryItems;
    let activeIndex = 0;
    let previousFocus = null;

    const visibleItems = () => galleryItems.filter((item) => {
      const album = item.closest(".gallery-album-view");
      return !item.hidden && (!album || !album.hidden);
    });
    const showImage = (index) => {
      activeIndex = (index + activeItems.length) % activeItems.length;
      const item = activeItems[activeIndex];
      const image = item.querySelector("img");
      const itemCaption = item.querySelector("span").textContent;
      caption.textContent = itemCaption;
      lightboxVideo.pause();
      lightboxVideo.removeAttribute("src");
      lightboxVideo.load();
      if (item.dataset.video) {
        lightboxImageLink.hidden = true;
        lightboxImageLink.removeAttribute("href");
        lightboxImageLink.removeAttribute("aria-label");
        lightboxImage.hidden = true;
        lightboxVideo.hidden = false;
        lightboxVideo.src = item.dataset.video;
        const playback = lightboxVideo.play();
        if (playback) {
          playback.catch(() => {
            if (activeItems[activeIndex] === item) {
              caption.textContent = `${itemCaption} — Press play to start the video.`;
            }
          });
        }
      } else {
        const imagePath = item.dataset.full || image.src;
        const imageUrl = new URL(imagePath, document.baseURI);
        lightboxImageLink.href = imageUrl.href;
        lightboxImageLink.setAttribute("aria-label", `Open full-size image: ${image.alt || itemCaption}`);
        lightboxImageLink.hidden = false;
        lightboxVideo.hidden = true;
        lightboxImage.hidden = false;
        lightboxImage.src = imagePath;
        lightboxImage.alt = image.alt;
      }
      counter.textContent = `${activeIndex + 1} / ${activeItems.length}`;
    };
    const openLightbox = (item) => {
      activeItems = visibleItems();
      activeIndex = activeItems.indexOf(item);
      previousFocus = item;
      showImage(activeIndex);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      closeButton.focus();
    };
    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("lightbox-open");
      lightboxImageLink.removeAttribute("href");
      lightboxImageLink.removeAttribute("aria-label");
      lightboxImage.removeAttribute("src");
      lightboxVideo.pause();
      lightboxVideo.removeAttribute("src");
      lightboxVideo.load();
      lightboxVideo.hidden = true;
      lightboxImage.hidden = false;
      if (previousFocus) previousFocus.focus();
    };

    galleryItems.forEach((item) => item.addEventListener("click", () => openLightbox(item)));
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showImage(activeIndex - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => showImage(activeIndex + 1));
    closeButton.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showImage(activeIndex - 1);
      if (event.key === "ArrowRight") showImage(activeIndex + 1);
    });
  }
});
