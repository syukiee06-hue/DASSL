"use strict";

document.addEventListener("DOMContentLoaded", () => {
  console.log(
    "This web is for DASSL the church official website.\n"
    + "Piya-piya ko man matag allo\n"
    + "Translation: Ingat kayo araw araw"
  );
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

  const header = document.querySelector(".site-header");
  const primaryNav = document.querySelector(".primary-nav");
  if (header && primaryNav && !header.querySelector(".header-actions")) {
    if (!primaryNav.querySelector('a[href="featured.html"]')) {
      primaryNav.insertAdjacentHTML("beforeend", '<a href="featured.html">Featured</a>');
    }
    const actions = document.createElement("div");
    actions.className = "header-actions";
    const searchButtonMarkup = isHomePage ? "" : `
      <button class="header-search-button" type="button" aria-label="Search this website" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m16.5 16.5 4 4"></path></svg>
      </button>`;
    actions.innerHTML = `
      ${searchButtonMarkup}
      <a class="header-social" href="https://www.facebook.com/profile.php?id=61572726751216" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 8.2V6.7c0-.7.5-.9 1-.9h2V2.2L14.5 2c-3.1 0-4.1 2.3-4.1 3.8v2.4H8v3.5h2.4V22h4V11.7h2.8l.4-3.5h-3.2Z"></path></svg>
      </a>
      <a class="header-social" href="https://www.youtube.com/channel/UCbOjidYkZgdYnLj7vw2o54g" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z"></path></svg>
      </a>
    `;
    primaryNav.insertAdjacentElement("afterend", actions);
  }

  if (!document.querySelector(".announcement-strip")) {
    const announcement = document.createElement("div");
    announcement.className = "announcement-strip";
    announcement.innerHTML = `<p><strong>Local time</strong><time data-ph-time>Loading Philippine time…</time><time data-ph-date>Loading Philippine date…</time></p>`;
    header?.insertAdjacentElement("afterend", announcement);
  }

  const searchButton = document.querySelector(".header-search-button");
  if (searchButton && !document.querySelector(".site-search-dialog")) {
    const searchDialog = document.createElement("dialog");
    searchDialog.className = "site-search-dialog";
    searchDialog.innerHTML = `
      <form class="site-search-shell" method="dialog">
        <div class="site-search-header"><button type="submit" aria-label="Close search">×</button></div>
        <input id="site-search-input" class="site-search-input" type="search" aria-label="Search DASSL Church" placeholder="Search pages and actions…" autocomplete="off">
        <div class="site-search-results" aria-live="polite"></div>
      </form>`;
    document.body.append(searchDialog);
    const input = searchDialog.querySelector(".site-search-input");
    const results = searchDialog.querySelector(".site-search-results");
    const pages = [
      ["Home", "/", "Welcome and latest church updates"],
      ["Churches", "churches.html", "Our church locations"],
      ["Maps", "maps.html", "Directions and route maps"],
      ["Gallery", "gallery.html", "Photos and videos"],
      ["About", "about.html", "Church history, beliefs, and leadership"],
      ["Featured", "featured.html", "Fellowship 2026 and featured church videos"],
      ["Apps", "apps.html", "Android and iOS app information"],
      ["Sites", "sites.html", "Official website, social pages, and chat"],
      ["Source Code", "code.html", "Website source and open-source information"],
      ["Facebook", "https://www.facebook.com/profile.php?id=61572726751216", "Official Facebook page"],
      ["YouTube", "https://www.youtube.com/channel/UCbOjidYkZgdYnLj7vw2o54g", "Official YouTube channel"],
      ["Messenger", "https://m.me/61572726751216", "Message the church"]
    ];
    const renderResults = () => {
      const query = input.value.trim().toLowerCase();
      const matches = pages.filter((page) => page.join(" ").toLowerCase().includes(query)).slice(0, 8);
      results.innerHTML = matches.map((page) => `<a href="${page[1]}">${page[0]}<span>${page[2]}</span></a>`).join("") || "<p>No matches found.</p>";
      results.querySelectorAll("a[href]").forEach((link) => updatePageLink(link));
    };
    searchButton.addEventListener("click", () => {
      searchDialog.showModal();
      input.value = "";
      renderResults();
      input.focus();
    });
    input.addEventListener("input", renderResults);
    searchDialog.addEventListener("click", (event) => {
      if (event.target === searchDialog) searchDialog.close();
    });
  }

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

      const copyLinkButton = album.querySelector("[data-copy-album-link]");
      const shareStatus = album.querySelector(".album-share-status");
      if (copyLinkButton && shareStatus) {
        copyLinkButton.addEventListener("click", async () => {
          const shareUrl = new URL(window.location.href);
          shareUrl.hash = album.id;

          if (!navigator.clipboard?.writeText) {
            shareStatus.textContent = "Clipboard unavailable. Use the open album link.";
            return;
          }

          try {
            await navigator.clipboard.writeText(shareUrl.href);
            shareStatus.textContent = "Album link copied.";
          } catch (error) {
            console.error("Could not copy the album link.", error);
            shareStatus.textContent = "Could not copy. Use the open album link.";
          }
        });
      }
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
