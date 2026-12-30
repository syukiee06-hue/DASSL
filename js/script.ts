"use strict";

document.addEventListener("DOMContentLoaded", (): void => {
  for (let messageNumber: number = 1; messageNumber <= 7; messageNumber += 1) {
    console.info(`DASSL site scripts loaded (${messageNumber}/7).`);
  }
  const currentUrl = new URL(window.location.href);
  const pageFilename: string =
    currentUrl.pathname.split("/").pop() || "index.html";
  const isHomePage: boolean =
    currentUrl.pathname === "/" ||
    pageFilename === "index.html" ||
    pageFilename === "home.html";
  const createRandomDASSLValue = (): string => {
    const bytes: Uint8Array = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    return Array.from(
      bytes,
      (byte: number): string => byte.toString(16).padStart(2, "0")
    ).join("");
  };
  const pageRoutes: Set<string> = new Set([
    "/featured",
    "/churches",
    "/maps",
    "/gallery",
    "/about",
    "/apps",
    "/sites",
    "/code",
    "/open-source"
  ]);

  if (isHomePage && currentUrl.search) {
    currentUrl.search = "";
    window.history.replaceState(
      {},
      "",
      `${currentUrl.pathname}${currentUrl.hash}`
    );
  } else if (!isHomePage) {
    currentUrl.searchParams.set("dassl", createRandomDASSLValue());
    window.history.replaceState(
      {},
      "",
      `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
    );
  }

  const updatePageLink = (link: HTMLAnchorElement): void => {
    const targetUrl: URL = new URL(link.href, currentUrl);
    if (targetUrl.origin !== currentUrl.origin) {
      return;
    }
    const targetPage: string =
      targetUrl.pathname.split("/").pop() || "index.html";
    const isHomeTarget: boolean =
      targetUrl.pathname === "/" ||
      targetPage === "index.html" ||
      targetPage === "home.html";

    if (isHomeTarget) {
      targetUrl.search = "";
      link.href = targetUrl.href;
      return;
    }
    const targetPath: string =
      targetUrl.pathname.replace(/\/+$/, "") || "/";
    if (!pageRoutes.has(targetPath) && !targetPage.endsWith(".html")) {
      return;
    }
    if (targetUrl.pathname === currentUrl.pathname && targetUrl.hash) {
      currentUrl.searchParams.forEach((_value: string, key: string): void => {
        if (!targetUrl.searchParams.has(key)) {
          currentUrl.searchParams.getAll(key).forEach(
            (parameterValue: string): void => {
              targetUrl.searchParams.append(key, parameterValue);
            }
          );
        }
      });
      link.href = targetUrl.href;
      return;
    }

    currentUrl.searchParams.forEach((_value: string, key: string): void => {
      if (key !== "dassl" && !targetUrl.searchParams.has(key)) {
        currentUrl.searchParams.getAll(key).forEach(
          (parameterValue: string): void => {
            targetUrl.searchParams.append(key, parameterValue);
          }
        );
      }
    });
    targetUrl.searchParams.set("dassl", createRandomDASSLValue());
    link.href = targetUrl.href;
  };

  document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(
    (link: HTMLAnchorElement): void => {
      updatePageLink(link);
      link.addEventListener("click", (): void => updatePageLink(link));
    }
  );

  const privacyDialog: HTMLDialogElement | null =
    document.querySelector<HTMLDialogElement>("#privacy-policy-dialog");

  if (privacyDialog instanceof HTMLDialogElement) {
    const dismissalKey: string = "dassl-privacy-policy-dismissed";
    let dismissedThisSession: boolean = false;

    try {
      dismissedThisSession =
        window.sessionStorage.getItem(dismissalKey) === "true";
    } catch (error: unknown) {
      console.warn(
        "Could not read the privacy policy dismissal state.",
        error
      );
    }

    privacyDialog.addEventListener("close", (): void => {
      try {
        window.sessionStorage.setItem(dismissalKey, "true");
      } catch (error: unknown) {
        console.warn(
          "Could not save the privacy policy dismissal state.",
          error
        );
      }
    });

    if (!dismissedThisSession) {
      privacyDialog.showModal();
    }
  }

  const menuToggle: HTMLElement | null =
    document.querySelector<HTMLElement>(".menu-toggle");
  const navigation: HTMLElement | null =
    document.querySelector<HTMLElement>(".primary-nav");

  if (menuToggle && navigation) {
    const closeMenu = (): void => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      navigation.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    };

    menuToggle.addEventListener("click", (): void => {
      const isOpen: boolean =
        menuToggle.getAttribute("aria-expanded") === "true";

      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Open navigation menu" : "Close navigation menu"
      );
      navigation.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });

    navigation.addEventListener("click", (event: Event): void => {
      if (event.target instanceof HTMLAnchorElement) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  const currentPage: string =
    window.location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll<HTMLAnchorElement>(".primary-nav a").forEach(
    (link: HTMLAnchorElement): void => {
      if (link.getAttribute("href") === currentPage) {
        link.setAttribute("aria-current", "page");
      }
    }
  );

  const updateClock = (): void => {
    const now: Date = new Date();
    const timeText: string = new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    }).format(now);

    const dateText: string = new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(now);

    document.querySelectorAll<HTMLElement>("[data-ph-time]").forEach(
      (element: HTMLElement): void => {
        element.textContent = timeText;
      }
    );

    document.querySelectorAll<HTMLElement>("[data-ph-date]").forEach(
      (element: HTMLElement): void => {
        element.textContent = dateText;
        element.setAttribute(
          "datetime",
          new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Manila",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
          }).format(now)
        );
      }
    );

    document.querySelectorAll<HTMLElement>("[data-year]").forEach(
      (element: HTMLElement): void => {
        element.textContent = String(now.getFullYear());
      }
    );
  };

  updateClock();
  window.setInterval(updateClock, 1000);

  const revealItems: NodeListOf<HTMLElement> =
    document.querySelectorAll<HTMLElement>(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (
        entries: IntersectionObserverEntry[],
        currentObserver: IntersectionObserver
      ): void => {
        entries.forEach((entry: IntersectionObserverEntry): void => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((item: HTMLElement): void => {
      observer.observe(item);
    });
  } else {
    revealItems.forEach((item: HTMLElement): void => {
      item.classList.add("is-visible");
    });
  }

  const folderView: HTMLElement | null =
    document.querySelector<HTMLElement>("#gallery-folders");
  const albumViews: NodeListOf<HTMLElement> =
    document.querySelectorAll<HTMLElement>(".gallery-album-view");
  const albumButtons: NodeListOf<HTMLButtonElement> =
    document.querySelectorAll<HTMLButtonElement>("[data-open-album]");
  const galleryItems: HTMLButtonElement[] =
    Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        ".gallery-photo-grid .gallery-item"
      )
    );

  if (folderView && albumViews.length && albumButtons.length) {
    const showFolders = (): void => {
      albumViews.forEach((album: HTMLElement): void => {
        album.hidden = true;
      });
      folderView.hidden = false;
      folderView
        .querySelector<HTMLButtonElement>("[data-open-album]")
        ?.focus();
    };

    const showAlbum = (
      album: HTMLElement,
      moveFocus: boolean
    ): void => {
      albumViews.forEach((view: HTMLElement): void => {
        view.hidden = view !== album;
      });
      folderView.hidden = true;
      if (moveFocus) {
        album
          .querySelector<HTMLButtonElement>("[data-back-to-folders]")
          ?.focus();
      }
      album.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    albumButtons.forEach((button: HTMLButtonElement): void => {
      button.addEventListener("click", (): void => {
        const target: string | undefined = button.dataset.albumTarget;
        if (!target) return;

        const album: HTMLElement | null =
          document.getElementById(target);
        if (!album) return;

        showAlbum(album, true);
      });
    });

    albumViews.forEach((album: HTMLElement): void => {
      album
        .querySelectorAll<HTMLButtonElement>("[data-back-to-folders]")
        .forEach((button: HTMLButtonElement): void => {
          button.addEventListener("click", showFolders);
        });
    });

    const requestedAlbum: HTMLElement | null = window.location.hash
      ? document.getElementById(window.location.hash.slice(1))
      : null;

    if (
      requestedAlbum &&
      requestedAlbum.matches(".gallery-album-view")
    ) {
      showAlbum(requestedAlbum, false);
    }
  }

  const lightbox: HTMLElement | null =
    document.querySelector<HTMLElement>(".lightbox");

  if (lightbox && galleryItems.length) {
    const lightboxImage: HTMLImageElement | null =
      lightbox.querySelector<HTMLImageElement>("figure img");
    const lightboxVideo: HTMLVideoElement | null =
      lightbox.querySelector<HTMLVideoElement>("figure video");
    const caption: HTMLElement | null =
      lightbox.querySelector<HTMLElement>("figcaption");
    const counter: HTMLElement | null =
      lightbox.querySelector<HTMLElement>(".lightbox-count");
    const closeButton: HTMLButtonElement | null =
      lightbox.querySelector<HTMLButtonElement>(".lightbox-close");

    let activeItems: HTMLButtonElement[] = galleryItems;
    let activeIndex: number = 0;
    let previousFocus: HTMLButtonElement | null = null;

    const visibleItems = (): HTMLButtonElement[] =>
      galleryItems.filter((item: HTMLButtonElement): boolean => {
        const album: HTMLElement | null =
          item.closest<HTMLElement>(".gallery-album-view");
        return !item.hidden && (!album || !album.hidden);
      });

    const showImage = (index: number): void => {
      if (!lightboxImage || !lightboxVideo || !caption || !counter) {
        return;
      }

      activeIndex =
        (index + activeItems.length) % activeItems.length;
      const item: HTMLButtonElement = activeItems[activeIndex];
      const image: HTMLImageElement | null =
        item.querySelector<HTMLImageElement>("img");
      const itemCaption: string =
        item.querySelector<HTMLElement>("span")?.textContent || "";

      caption.textContent = itemCaption;
      lightboxVideo.pause();
      lightboxVideo.removeAttribute("src");
      lightboxVideo.load();

      if (item.dataset.video) {
        lightboxImage.hidden = true;
        lightboxVideo.hidden = false;
        lightboxVideo.src = item.dataset.video;

        const playback: Promise<void> | undefined =
          lightboxVideo.play();
        if (playback) {
          playback.catch((): void => {
            if (activeItems[activeIndex] === item) {
              caption.textContent =
                `${itemCaption} — Press play to start the video.`;
            }
          });
        }
      } else {
        lightboxVideo.hidden = true;
        lightboxImage.hidden = false;
        lightboxImage.src =
          item.dataset.full || image?.src || "";
        lightboxImage.alt = image?.alt || "";
      }

      counter.textContent =
        `${activeIndex + 1} / ${activeItems.length}`;
    };

    const openLightbox = (item: HTMLButtonElement): void => {
      activeItems = visibleItems();
      activeIndex = activeItems.indexOf(item);
      previousFocus = item;
      showImage(activeIndex);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      closeButton?.focus();
    };

    const closeLightbox = (): void => {
      if (!lightboxImage || !lightboxVideo) return;

      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("lightbox-open");
      lightboxImage.removeAttribute("src");
      lightboxVideo.pause();
      lightboxVideo.removeAttribute("src");
      lightboxVideo.load();
      lightboxVideo.hidden = true;
      lightboxImage.hidden = false;
      previousFocus?.focus();
    };

    galleryItems.forEach((item: HTMLButtonElement): void => {
      item.addEventListener("click", (): void =>
        openLightbox(item)
      );
    });

    lightbox
      .querySelector<HTMLButtonElement>(".lightbox-prev")
      ?.addEventListener("click", (): void =>
        showImage(activeIndex - 1)
      );
    lightbox
      .querySelector<HTMLButtonElement>(".lightbox-next")
      ?.addEventListener("click", (): void =>
        showImage(activeIndex + 1)
      );
    closeButton?.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event: MouseEvent): void => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (event: KeyboardEvent): void => {
      if (!lightbox.classList.contains("is-open")) return;

      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showImage(activeIndex - 1);
      if (event.key === "ArrowRight") showImage(activeIndex + 1);
    });
  }
});
