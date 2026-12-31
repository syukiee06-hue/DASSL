"use strict";

document.addEventListener("DOMContentLoaded", () => {
  console.log(
    "This web is for DASSL the church official website.\n"
    + "Piya-piya ko man matag allo\n"
    + "Translation: Ingat kayo araw araw"
  );
  const currentUrl = new URL(window.location.href);
  const pageFilename = currentUrl.pathname.split("/").pop() || "index.html";
  const isHomePage = currentUrl.pathname === "/" || currentUrl.pathname === "/homepage" || pageFilename === "index.html" || pageFilename === "home.html";
  if (isHomePage) {
    const manilaDate = Object.fromEntries(new Intl.DateTimeFormat("en", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
    const isNewYearGreetingPeriod =
      (manilaDate.year === "2026" && manilaDate.month === "12" && manilaDate.day === "31")
      || (manilaDate.year === "2027" && manilaDate.month === "01" && manilaDate.day === "01");
    if (isNewYearGreetingPeriod) {
      const greeting = document.createElement("aside");
      greeting.className = "new-year-greeting";
      greeting.setAttribute("role", "status");
      greeting.setAttribute("aria-live", "polite");
      greeting.innerHTML = "<span>Happy New Year</span><strong>Kadayawan ki kani manto am'me</strong>";
      document.body.append(greeting);
      window.setTimeout(() => greeting.remove(), 4000);
    }
  }
  const pageRoutes = new Set([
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
    const isHomeTarget = targetUrl.pathname === "/" || targetUrl.pathname === "/homepage" || targetPage === "index.html" || targetPage === "home.html";

    if (isHomeTarget) {
      targetUrl.search = "";
      link.href = targetUrl.href;
      return;
    }
    const targetPath = targetUrl.pathname.replace(/\/+$/, "") || "/";
    if (!pageRoutes.has(targetPath) && !targetPage.endsWith(".html")) return;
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
  const headerInner = header?.querySelector(".header-inner");
  const primaryNav = document.querySelector(".primary-nav");
  if (header && primaryNav) {
    const homeLink = primaryNav.querySelector("a");
    let featuredLink = Array.from(primaryNav.querySelectorAll("a")).find(
      (link) => new URL(link.href).pathname.replace(/\.html$/, "").replace(/\/+$/, "") === "/featured"
    );
    if (!featuredLink) {
      const link = document.createElement("a");
      link.href = "/featured";
      link.textContent = "Featured";
      featuredLink = link;
    }
    if (homeLink) {
      homeLink.insertAdjacentElement("afterend", featuredLink);
    }
    if (!header.querySelector(".header-actions")) {
      const actions = document.createElement("div");
      actions.className = "header-actions";
      actions.innerHTML = `
      <a class="header-social" href="https://www.facebook.com/profile.php?id=61572726751216" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 8.2V6.7c0-.7.5-.9 1-.9h2V2.2L14.5 2c-3.1 0-4.1 2.3-4.1 3.8v2.4H8v3.5h2.4V22h4V11.7h2.8l.4-3.5h-3.2Z"></path></svg>
      </a>
      <a class="header-social" href="https://www.youtube.com/channel/UCbOjidYkZgdYnLj7vw2o54g" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z"></path></svg>
      </a>
      <a class="header-social" href="https://m.me/61572726751216" target="_blank" rel="noopener noreferrer" aria-label="Messenger">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.5 2 2 6.1 2 11.2c0 2 0.7 3.8 1.9 5.2L3 22l5-2.5c1.2.4 2.6.7 4 .7 5.5 0 10-3.8 10-8.6S17.5 2 12 2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"></path><path d="m5.5 14 4.1-4.3 3 2.3 5.9-3.7-4.1 4.3-3-2.3-5.9 3.7Z"></path></svg>
      </a>
    `;
      primaryNav.insertAdjacentElement("afterend", actions);
    }
  }

  if (headerInner && !headerInner.querySelector(".holiday-widget")) {
    const holidayWidget = document.createElement("div");
    holidayWidget.className = "holiday-widget";
    holidayWidget.innerHTML = `
      <button class="holiday-widget-toggle" type="button" aria-label="Open upcoming holidays" aria-expanded="false" aria-controls="holiday-widget-panel">
        <span class="holiday-widget-summary">
          <span class="holiday-widget-heading">UPCOMING HOLIDAYS</span>
          <span data-holiday-next>Loading holidays...</span>
        </span>
      </button>
      <section class="holiday-widget-panel" id="holiday-widget-panel" role="dialog" aria-label="Upcoming Philippine public and Christian holidays" hidden>
        <div class="holiday-widget-panel-heading">
          <p>Philippine public and Christian holidays</p>
          <h2>Upcoming holidays</h2>
        </div>
        <ul class="holiday-widget-list" data-holiday-list></ul>
        <p class="holiday-widget-status" role="status" aria-live="polite"></p>
        <button class="holiday-widget-retry" type="button" data-holiday-retry hidden>Retry holiday data</button>
        <p class="holiday-widget-source">
          Philippine public holidays via <a href="https://date.nager.at/" target="_blank" rel="noopener noreferrer">Nager.Date</a>; Christian observances included.
        </p>
      </section>
    `;
    headerInner.append(holidayWidget);
  }

  if (!document.querySelector(".announcement-strip")) {
    const announcement = document.createElement("div");
    announcement.className = "announcement-strip";
    announcement.innerHTML = `<p><strong>Local time</strong><time data-ph-time>Loading Philippine time…</time><time data-ph-date>Loading Philippine date…</time></p>`;
    header?.insertAdjacentElement("afterend", announcement);
  }

  const holidayWidget = headerInner?.querySelector(".holiday-widget");
  if (holidayWidget instanceof HTMLElement) {
    const toggle = holidayWidget.querySelector(".holiday-widget-toggle");
    const panel = holidayWidget.querySelector(".holiday-widget-panel");
    const nextLabel = holidayWidget.querySelector("[data-holiday-next]");
    const holidayList = holidayWidget.querySelector("[data-holiday-list]");
    const status = holidayWidget.querySelector(".holiday-widget-status");
    const retryButton = holidayWidget.querySelector("[data-holiday-retry]");

    if (
      toggle instanceof HTMLButtonElement
      && panel instanceof HTMLElement
      && nextLabel instanceof HTMLElement
      && holidayList instanceof HTMLElement
      && status instanceof HTMLElement
      && retryButton instanceof HTMLButtonElement
    ) {
      const holidayCache = new Map();
      const holidayDateFormatter = new Intl.DateTimeFormat("en-PH", {
        timeZone: "UTC",
        month: "short",
        day: "numeric",
        year: "numeric"
      });
      const getManilaDate = () => {
        const parts = Object.fromEntries(new Intl.DateTimeFormat("en-PH", {
          timeZone: "Asia/Manila",
          year: "numeric",
          month: "numeric",
          day: "numeric"
        }).formatToParts(new Date()).map((part) => [part.type, part.value]));
        return {
          year: Number(parts.year),
          month: Number(parts.month),
          day: Number(parts.day)
        };
      };
      const toIsoDate = (year, month, day) => (
        `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
      );
      const shiftIsoDate = (isoDate, days) => {
        const shifted = new Date(`${isoDate}T00:00:00Z`);
        shifted.setUTCDate(shifted.getUTCDate() + days);
        return shifted.toISOString().slice(0, 10);
      };
      const getEasterDate = (year) => {
        const a = year % 19;
        const b = Math.floor(year / 100);
        const c = year % 100;
        const d = Math.floor(b / 4);
        const e = b % 4;
        const f = Math.floor((b + 8) / 25);
        const g = Math.floor((b - f + 1) / 3);
        const h = (19 * a + b - d - g + 15) % 30;
        const i = Math.floor(c / 4);
        const k = c % 4;
        const l = (32 + 2 * e + 2 * i - h - k) % 7;
        const m = Math.floor((a + 11 * h + 22 * l) / 451);
        const value = h + l - 7 * m + 114;
        return toIsoDate(year, Math.floor(value / 31), (value % 31) + 1);
      };
      const addChristianObservances = (year, addHoliday) => {
        [
          [toIsoDate(year, 1, 6), "Epiphany"],
          [toIsoDate(year, 11, 1), "All Saints' Day"],
          [toIsoDate(year, 12, 8), "Immaculate Conception"],
          [toIsoDate(year, 12, 25), "Christmas Day"]
        ].forEach(([date, name]) => addHoliday(date, name, "Christian"));

        const easter = getEasterDate(year);
        [
          [shiftIsoDate(easter, -46), "Ash Wednesday"],
          [shiftIsoDate(easter, -7), "Palm Sunday"],
          [shiftIsoDate(easter, -3), "Maundy Thursday"],
          [shiftIsoDate(easter, -2), "Good Friday"],
          [shiftIsoDate(easter, -1), "Holy Saturday"],
          [easter, "Easter Sunday"],
          [shiftIsoDate(easter, 49), "Pentecost Sunday"]
        ].forEach(([date, name]) => addHoliday(date, name, "Christian"));
      };
      const loadHolidayYear = (year) => {
        if (holidayCache.has(year)) return holidayCache.get(year);

        const request = (async () => {
          const holidaysByDate = new Map();
          const addHoliday = (date, name, category) => {
            let holiday = holidaysByDate.get(date);
            if (!holiday) {
              holiday = { date, names: [], categories: new Set() };
              holidaysByDate.set(date, holiday);
            }
            const normalizedName = name.toLowerCase();
            const alreadyListed = holiday.names.some((existingName) => (
              existingName.toLowerCase().includes(normalizedName)
            ));
            if (!alreadyListed) holiday.names.push(name);
            holiday.categories.add(category);
          };
          let publicHolidayError = "";
          const controller = new AbortController();
          const timeoutId = window.setTimeout(() => controller.abort(), 10000);

          try {
            const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/PH`, {
              headers: { Accept: "application/json" },
              signal: controller.signal
            });
            if (!response.ok) {
              throw new Error(`Holiday service returned HTTP ${response.status}.`);
            }
            const publicHolidays = await response.json();
            if (!Array.isArray(publicHolidays)) {
              throw new TypeError("Holiday service returned an invalid response.");
            }
            publicHolidays.forEach((holiday) => {
              if (
                !holiday
                || typeof holiday.date !== "string"
                || !new RegExp(`^${year}-\\d{2}-\\d{2}$`).test(holiday.date)
                || typeof holiday.name !== "string"
              ) {
                console.warn("Skipping an invalid public holiday record.", holiday);
                return;
              }
              const localName = typeof holiday.localName === "string" ? holiday.localName.trim() : "";
              const englishName = holiday.name.trim();
              const name = localName && localName !== englishName
                ? `${localName} (${englishName})`
                : englishName || localName;
              if (!name) {
                console.warn("Skipping a public holiday record without a name.", holiday);
                return;
              }
              addHoliday(holiday.date, name, "Public");
            });
          } catch (error) {
            console.warn(`Could not load Philippine public holidays for ${year}.`, error);
            publicHolidayError = `Philippine public holidays for ${year} could not be loaded. Christian observances are still shown.`;
          } finally {
            window.clearTimeout(timeoutId);
          }

          addChristianObservances(year, addHoliday);
          return {
            holidays: Array.from(holidaysByDate.values())
              .map((holiday) => ({ ...holiday, categories: Array.from(holiday.categories) }))
              .sort((first, second) => first.date.localeCompare(second.date)),
            publicHolidayError
          };
        })();
        holidayCache.set(year, request);
        return request;
      };

      let today = getManilaDate();
      let holidayListIsOpen = false;
      let renderVersion = 0;
      const todayIso = () => toIsoDate(today.year, today.month, today.day);
      const getUpcomingHolidays = async () => {
        today = getManilaDate();
        const currentDateIso = todayIso();
        const years = await Promise.all([
          loadHolidayYear(today.year),
          loadHolidayYear(today.year + 1)
        ]);
        return {
          holidays: years.flatMap((yearData) => yearData.holidays)
            .filter((holiday) => holiday.date >= currentDateIso)
            .sort((first, second) => first.date.localeCompare(second.date)),
          publicHolidayErrors: years.map((yearData) => yearData.publicHolidayError).filter(Boolean)
        };
      };
      const updateHolidaySummary = async () => {
        const { holidays } = await getUpcomingHolidays();
        const nextHoliday = holidays[0];
        if (nextHoliday) {
          const firstName = nextHoliday.names[0];
          const englishName = firstName.match(/\(([^()]+)\)$/)?.[1] || firstName;
          const date = holidayDateFormatter.format(new Date(`${nextHoliday.date}T00:00:00Z`));
          nextLabel.textContent = `${englishName} | ${date}`;
          toggle.setAttribute("aria-label", `Open upcoming holidays. Next holiday: ${englishName}, ${date}`);
        } else {
          nextLabel.textContent = "No upcoming holidays available.";
          toggle.setAttribute("aria-label", "Open upcoming holidays. No upcoming holidays are available.");
        }
      };
      const renderHolidayList = async () => {
        const version = ++renderVersion;
        holidayList.replaceChildren();
        status.textContent = "Loading upcoming holidays...";
        retryButton.hidden = true;

        const { holidays, publicHolidayErrors } = await getUpcomingHolidays();
        if (version !== renderVersion || !holidayListIsOpen) return;

        const upcoming = holidays.slice(0, 10);
        if (upcoming.length === 0) {
          const empty = document.createElement("li");
          empty.className = "holiday-widget-empty";
          empty.textContent = "No upcoming holidays are listed.";
          holidayList.append(empty);
        } else {
          upcoming.forEach((holiday) => {
            const item = document.createElement("li");
            item.className = "holiday-widget-item";
            const date = document.createElement("time");
            date.dateTime = holiday.date;
            date.textContent = holidayDateFormatter.format(new Date(`${holiday.date}T00:00:00Z`));
            const details = document.createElement("span");
            details.className = "holiday-widget-item-details";
            const name = document.createElement("strong");
            name.textContent = holiday.names.join(" / ");
            const categories = document.createElement("small");
            categories.textContent = holiday.categories.map((category) => (
              category === "Public" ? "PH public holiday" : "Christian observance"
            )).join(" + ");
            details.append(name, categories);
            item.append(date, details);
            holidayList.append(item);
          });
        }

        status.textContent = publicHolidayErrors[0]
          || "Showing the next Philippine public holidays and Christian observances.";
        retryButton.hidden = publicHolidayErrors.length === 0;
      };
      const setHolidayListOpen = (isOpen) => {
        holidayListIsOpen = isOpen;
        panel.hidden = !isOpen;
        toggle.setAttribute("aria-expanded", String(isOpen));
        if (isOpen) void renderHolidayList();
      };

      toggle.addEventListener("click", () => setHolidayListOpen(!holidayListIsOpen));
      retryButton.addEventListener("click", () => {
        const currentYear = getManilaDate().year;
        holidayCache.delete(currentYear);
        holidayCache.delete(currentYear + 1);
        void updateHolidaySummary();
        void renderHolidayList();
      });
      document.addEventListener("click", (event) => {
        if (event.target instanceof Node && !holidayWidget.contains(event.target)) {
          setHolidayListOpen(false);
        }
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && holidayListIsOpen) setHolidayListOpen(false);
      });

      void updateHolidaySummary().catch((error) => {
        console.error("Could not prepare the holiday summary.", error);
        nextLabel.textContent = "Holiday information unavailable.";
        status.textContent = "The holiday list could not be prepared.";
      });
      let lastDate = todayIso();
      window.setInterval(() => {
        const currentDate = getManilaDate();
        const currentDateIso = toIsoDate(currentDate.year, currentDate.month, currentDate.day);
        if (currentDateIso !== lastDate) {
          today = currentDate;
          lastDate = currentDateIso;
          void updateHolidaySummary();
          if (holidayListIsOpen) void renderHolidayList();
        }
      }, 60000);
    } else {
      console.error("Holiday widget markup is incomplete.");
    }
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
      ["Churches", "/churches", "Our church locations"],
      ["Maps", "/maps", "Directions and route maps"],
      ["Gallery", "/gallery", "Photos and videos"],
      ["About", "/about", "Church history, beliefs, and leadership"],
      ["Featured", "/featured", "Fellowship 2026 and featured church videos"],
      ["Apps", "/apps", "Android and iOS app information"],
      ["Sites", "/sites", "Official website, social pages, and chat"],
      ["Source Code", "/code", "Website source and open-source information"],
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
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const currentPage = window.location.pathname.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  document.querySelectorAll(".primary-nav a").forEach((link) => {
    const linkedPage = new URL(link.href).pathname.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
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
