"use strict";

const desktop = window.dasslDesktop;
const content = document.querySelector("#pageContent");
const pageTitle = document.querySelector("#pageTitle");
const pageEyebrow = document.querySelector("#pageEyebrow");
const searchInput = document.querySelector("#globalSearch");
const searchResults = document.querySelector("#searchResults");
const toast = document.querySelector("#toast");
const pageNames = {
  dashboard: "Home Dashboard",
  watch: "Live Worship & Watch",
  churches: "Our Churches & Maps",
  media: "Media & Albums",
  chat: "DASSLChat Community",
  sites: "Apps & Sites",
  about: "About & SEC Info"
};
const pageEyebrows = {
  dashboard: "WELCOME TO THE CHURCH HUB",
  watch: "WORSHIP TOGETHER",
  churches: "GATHER AS ONE COMMUNITY",
  media: "MOMENTS FROM OUR CHURCH",
  chat: "STAY CONNECTED",
  sites: "CHURCH LINKS",
  about: "OUR CHURCH"
};
const destinations = {
  home: "https://dasslweb.vercel.app/",
  featured: "https://dasslweb.vercel.app/featured",
  churches: "https://dasslweb.vercel.app/churches",
  maps: "https://dasslweb.vercel.app/maps",
  gallery: "https://dasslweb.vercel.app/gallery",
  fellowship: "https://dasslweb.vercel.app/gallery#fellowship-2026-album",
  giladan: "https://dasslweb.vercel.app/gallery#apo-album",
  apps: "https://dasslweb.vercel.app/apps",
  sites: "https://dasslweb.vercel.app/sites",
  about: "https://dasslweb.vercel.app/about",
  chat: "https://dasslmchat.vercel.app/",
  facebook: "https://www.facebook.com/profile.php?id=61572726751216",
  youtube: "https://www.youtube.com/channel/UCbOjidYkZgdYnLj7vw2o54g",
  sabang: "https://www.youtube.com/watch?v=Zh7IrKR45Qw",
  prayer: "https://dasslmchat.vercel.app/"
};
const quickActions = [
  { title: "Our Churches", detail: "Find a local gathering", icon: "⌖", page: "churches" },
  { title: "DASSLChat", detail: "Connect with the community", icon: "◌", open: "chat" },
  { title: "Events & Maps", detail: "Explore church locations", icon: "⌘", page: "churches" },
  { title: "Fellowship 2026", detail: "Photos from our gathering", icon: "▧", open: "fellowship" },
  { title: "Prayer Requests", detail: "Share a prayer request", icon: "♡", open: "prayer" },
  { title: "Giladan Activities", detail: "Explore the photo gallery", icon: "⌁", open: "giladan" }
];
const mediaItems = [
  { title: "FELLOWSHIP 2026", description: "Church family • Photos", image: "fellowship", alt: "Church members gathered at FELLOWSHIP 2026" },
  { title: "Sabang Highlight", description: "Worship and church life", image: "sabang", alt: "Worship gathering at the church" },
  { title: "Giladan Album", description: "Moments from Giladan", image: "giladan", alt: "Church activities in Giladan" }
];
const searchItems = [
  ...Object.entries(pageNames).map(([page, label]) => ({ label, kind: "Page", page })),
  { label: "FELLOWSHIP 2026 album", kind: "Album", page: "media" },
  { label: "Giladan activities", kind: "Album", page: "media" },
  { label: "Official DASSL YouTube", kind: "Link", open: "youtube" },
  { label: "DASSLChat", kind: "Link", open: "chat" },
  { label: "Facebook", kind: "Link", open: "facebook" }
];
let toastTimer;

function mediaCards() {
  return `<div class="media-grid">${mediaItems.map((item) => `
    <article class="media-card">
      <div class="media-image"><img data-gallery-image="${item.image}" alt="${item.alt}" loading="lazy"></div>
      <div class="media-copy">
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <div class="media-actions">
          <button type="button" data-open="${item.image === "sabang" ? "sabang" : "gallery"}">${item.image === "sabang" ? "Watch" : "View album"}</button>
          <button type="button" data-download="picture" data-download-image="${item.image}">Save picture</button>
        </div>
      </div>
    </article>`).join("")}</div>`;
}

function dashboardPage() {
  return `
    <section class="hero-card" aria-label="Welcome to Davao Apo Sandawa Sarili Langis Church">
      <img class="hero-mountain" data-gallery-image="mountain" alt="" aria-hidden="true">
      <img class="hero-stage" data-gallery-image="worship" alt="" aria-hidden="true">
      <div class="hero-vignette"></div>
      <div class="hero-content">
        <p class="eyebrow">DAVAO APO SANDAWA SARILI LANGIS CHURCH</p>
        <h2>WELCOME HOME</h2>
        <p class="hero-subtitle">AMA, BATA, ISPIRITO</p>
        <div class="hero-actions">
          <button class="ghost-button" type="button" data-open="youtube">▶ &nbsp;WATCH WORSHIP</button>
          <button class="ghost-button" type="button" data-page="churches">OUR CHURCHES</button>
          <button class="ghost-button" type="button" data-open="chat">OPEN DASSLCHAT</button>
          <button class="ghost-button" type="button" data-page="churches">EVENT MAPS</button>
          <button class="ghost-button" type="button" data-page="media">GALLERY</button>
        </div>
        <div class="hero-bottom">
          <span class="live-pill"><span>●</span> WORSHIP ONLINE</span>
          <span class="hero-note">Join us Sundays at 8:30 AM &amp; 2:00 PM</span>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <div><p class="kicker">COMMUNITY &amp; FELLOWSHIP</p><h2>Quick Access</h2></div>
        <button class="text-button" type="button" data-page="sites">Explore church links <span aria-hidden="true">→</span></button>
      </div>
      <div class="quick-grid">${quickActions.map((item) => `
        <button class="quick-card" type="button" ${item.page ? `data-page="${item.page}"` : `data-open="${item.open}"`} ${item.album ? `data-album="${item.album}"` : ""}>
          <span class="quick-icon" aria-hidden="true">${item.icon}</span>
          <span><strong>${item.title}</strong><small>${item.detail}</small></span>
        </button>`).join("")}</div>
    </section>

    <section class="dashboard-grid">
      <article class="panel media-panel">
        <div class="section-heading">
          <div><p class="kicker">MEMORIES &amp; STORIES</p><h2>Latest Media &amp; Albums</h2><p class="panel-subtitle">A selection from the existing church gallery.</p></div>
          <button class="text-button" type="button" data-page="media">View all <span aria-hidden="true">→</span></button>
        </div>
        ${mediaCards()}
        <div class="download-actions">
          <button class="primary-button" type="button" data-page="media">↓ &nbsp;Download Album</button>
          <button class="quiet-button" type="button" data-page="media">↓ &nbsp;Download Picture</button>
          <span class="hero-note">Browse the bundled photos and albums. Works offline.</span>
        </div>
      </article>

      <aside class="side-rail">
        <article class="gathering-card">
          <div class="gathering-topline"><span>NEXT GATHERING</span><span class="gathering-date">SUNDAY WORSHIP</span></div>
          <h3>Gather in worship</h3>
          <p>Sabang Highlight &amp; Sunday Worship</p>
          <div class="gathering-time"><span class="time-chip">8:30 AM</span><span class="time-chip">2:00 PM</span></div>
          <button class="primary-button" type="button" data-open="youtube">Open worship channel <span aria-hidden="true">→</span></button>
          <button class="quiet-button" type="button" data-page="churches">Church locations &amp; directions</button>
        </article>
        <article class="panel community-panel">
          <div class="section-heading">
            <div><p class="kicker">COMMUNITY</p><h2>DASSLChat</h2></div>
            <span class="community-status"><span class="status-dot"></span> Online</span>
          </div>
          <p class="panel-subtitle">Connect with the church community, ask questions, and share a prayer request.</p>
          <div class="community-preview">
            <span class="chat-mark" aria-hidden="true">◌</span>
            <span><strong>Stay connected</strong><small>Open the community in the in-app browser.</small></span>
          </div>
          <button class="primary-button" type="button" data-open="chat">Open DASSLChat <span aria-hidden="true">→</span></button>
        </article>
      </aside>
    </section>`;
}

function watchPage() {
  return `
    <section class="hero-card">
      <img class="hero-mountain" data-gallery-image="mountain" alt="" aria-hidden="true">
      <img class="hero-stage" data-gallery-image="worship" alt="" aria-hidden="true">
      <div class="hero-vignette"></div>
      <div class="hero-content">
        <p class="eyebrow">DAVAO APO SANDAWA SARILI LANGIS CHURCH</p>
        <h2>WORSHIP TOGETHER</h2>
        <p class="hero-subtitle">SUNDAY WORSHIP • 8:30 AM &amp; 2:00 PM</p>
        <div class="hero-actions">
          <button class="ghost-button" type="button" data-open="youtube">▶ &nbsp;OPEN YOUTUBE CHANNEL</button>
          <button class="ghost-button" type="button" data-open="sabang">WATCH SABANG HIGHLIGHT</button>
        </div>
      </div>
    </section>
    <section class="content-grid section-block">
      <article class="page-card">
        <p class="kicker">WATCH ONLINE</p><h2>Official DASSL YouTube</h2>
        <p>Open the church's existing YouTube channel in the app's internal browser. A live stream will appear there when one is available.</p>
        <button class="primary-button" type="button" data-open="youtube">Open YouTube channel <span aria-hidden="true">→</span></button>
      </article>
      <article class="page-card">
        <p class="kicker">FEATURED VIDEO</p><h2>Sabang Highlight</h2>
        <p>Watch the featured Sabang video from the church's existing media links.</p>
        <button class="primary-button" type="button" data-open="sabang">Watch the video <span aria-hidden="true">→</span></button>
      </article>
    </section>`;
}

function churchesPage() {
  const locations = [
    ["01", "Ambanza 1", "Astorga Tubison (cemento)"],
    ["02", "Ambanza 2", "Brgy. Sibulan – Igpit"],
    ["03", "Ambanza 3", "Cavarisan"],
    ["04", "Ambanza 4", "Landig 1"],
    ["05", "DASSL Tudaya", "Davao Apo Sandawa Sarili Langis Church"]
  ];
  return `
    <section class="content-grid">
      <article class="panel">
        <div class="section-heading"><div><p class="kicker">OUR CHURCHES</p><h2>Gather near you</h2></div></div>
        <div class="location-list">${locations.map(([number, name, detail]) => `
          <div class="location-card"><span class="location-number">${number}</span><span><strong>${name}</strong><small>${detail}</small></span><button class="quiet-button" type="button" data-open="maps">Map</button></div>`).join("")}
        </div>
        <button class="primary-button space-top" type="button" data-open="churches">View church directory <span aria-hidden="true">→</span></button>
      </article>
      <article class="page-card">
        <p class="kicker">EVENTS &amp; DIRECTIONS</p><h2>Find a gathering</h2>
        <p>Use the existing church locations and maps page for directions and local gathering details.</p>
        <div class="notice-panel"><span aria-hidden="true">⌖</span><span><strong>Open the church map</strong><br>Location information is available from the church website. Online maps need an internet connection.</span></div>
        <button class="primary-button space-top" type="button" data-open="maps">Open maps in the app <span aria-hidden="true">→</span></button>
      </article>
    </section>`;
}

function mediaPage() {
  return `
    <article class="panel">
      <div class="section-heading">
        <div><p class="kicker">FROM THE EXISTING GALLERY</p><h2>Photos &amp; Albums</h2><p class="panel-subtitle">Browse every bundled gallery photo and save pictures one at a time, or download a complete album.</p></div>
        <button class="text-button" type="button" data-open="gallery">Open full gallery <span aria-hidden="true">→</span></button>
      </div>
      <section class="section-block">
        <div class="section-heading"><div><p class="kicker">DOWNLOAD A COMPLETE ALBUM</p><h2>Church Albums</h2></div></div>
        <div class="gallery-album-grid" id="galleryAlbumList"></div>
      </section>
      <section class="section-block">
        <div class="section-heading"><div><p class="kicker">SAVE PHOTOS INDIVIDUALLY</p><h2>All Pictures</h2></div><span class="local-ready" id="galleryPhotoCount">Loading gallery…</span></div>
        <div class="gallery-photo-grid" id="galleryPhotoList"></div>
      </section>
      <div class="notice-panel section-block" id="galleryLibraryStatus" role="status" aria-live="polite">Loading the bundled church gallery…</div>
    </article>
    <div class="notice-panel section-block"><span aria-hidden="true">▧</span><span><strong>Using existing photos only.</strong><br>The desktop app reuses the existing church website gallery and works offline.</span></div>`;
}

function createAlbumCard(album) {
  const card = document.createElement("article");
  card.className = "gallery-album-card";
  const previews = document.createElement("div");
  previews.className = "gallery-album-previews";
  album.images.slice(0, 3).forEach((photo) => {
    const image = document.createElement("img");
    image.src = photo.url;
    image.alt = "";
    image.loading = "lazy";
    previews.append(image);
  });
  const copy = document.createElement("div");
  copy.className = "gallery-album-copy";
  const title = document.createElement("h3");
  title.textContent = album.title;
  const detail = document.createElement("p");
  detail.textContent = `${album.count} ${album.count === 1 ? "photo" : "photos"}`;
  const button = document.createElement("button");
  button.className = "primary-button";
  button.type = "button";
  button.dataset.galleryAlbumId = album.id;
  button.textContent = "↓  Download album";
  copy.append(title, detail, button);
  card.append(previews, copy);
  return card;
}

function createPhotoCard(photo, albumTitle) {
  const card = document.createElement("article");
  card.className = "gallery-photo-card";
  const image = document.createElement("img");
  image.src = photo.url;
  image.alt = `${albumTitle} — ${photo.name}`;
  image.loading = "lazy";
  const copy = document.createElement("div");
  copy.className = "gallery-photo-copy";
  const title = document.createElement("h3");
  title.textContent = photo.name;
  const detail = document.createElement("p");
  detail.textContent = albumTitle;
  const button = document.createElement("button");
  button.className = "quiet-button";
  button.type = "button";
  button.dataset.galleryPhotoId = photo.id;
  button.textContent = "↓  Download picture";
  copy.append(title, detail, button);
  card.append(image, copy);
  return card;
}

async function loadGalleryLibrary() {
  const albumList = content.querySelector("#galleryAlbumList");
  const photoList = content.querySelector("#galleryPhotoList");
  const photoCount = content.querySelector("#galleryPhotoCount");
  const status = content.querySelector("#galleryLibraryStatus");
  if (!albumList || !photoList || !photoCount || !status) return;
  try {
    const albums = await desktop.listGallery();
    if (!Array.isArray(albums) || albums.length === 0) {
      throw new Error("No bundled gallery albums are available.");
    }
    const photos = albums.flatMap((album) =>
      album.images.map((photo) => ({ ...photo, albumTitle: album.title }))
    );
    albumList.replaceChildren(...albums.map(createAlbumCard));
    photoList.replaceChildren(...photos.map((photo) => createPhotoCard(photo, photo.albumTitle)));
    photoCount.textContent = `${photos.length} pictures`;
    status.remove();
  } catch (error) {
    console.error("Could not load bundled gallery albums.", error);
    status.classList.add("gallery-library-error");
    status.textContent = `Could not load the bundled church gallery: ${error.message}`;
  }
}

function chatPage() {
  return `
    <section class="content-grid">
      <article class="page-card">
        <p class="kicker">DASSLCHAT COMMUNITY</p><h2>Stay connected</h2>
        <p>Open DASSLChat to connect with the church, ask questions, and share requests. It opens in a window inside this app.</p>
        <button class="primary-button" type="button" data-open="chat">Open DASSLChat <span aria-hidden="true">→</span></button>
      </article>
      <article class="page-card">
        <p class="kicker">PRAYER &amp; SUPPORT</p><h2>Share a prayer request</h2>
        <p>Reach the church community through DASSLChat. Please avoid sharing sensitive personal information in public messages.</p>
        <button class="quiet-button" type="button" data-open="prayer">Continue to DASSLChat <span aria-hidden="true">→</span></button>
      </article>
    </section>`;
}

function sitesPage() {
  return `
    <section class="content-grid">
      <article class="page-card"><p class="kicker">CHURCH WEBSITE</p><h2>DASSL Online</h2><p>Visit the existing church website for featured updates, church locations, albums, and more.</p><button class="primary-button" type="button" data-open="home">Open church website <span aria-hidden="true">→</span></button></article>
      <article class="page-card"><p class="kicker">COMMUNITY</p><h2>DASSLChat</h2><p>Connect with the church community, ask questions, or send a privacy request.</p><button class="primary-button" type="button" data-open="chat">Open DASSLChat <span aria-hidden="true">→</span></button></article>
      <article class="page-card"><p class="kicker">SOCIAL</p><h2>Facebook</h2><p>Visit the church's existing Facebook page.</p><button class="quiet-button" type="button" data-open="facebook">Open Facebook <span aria-hidden="true">→</span></button></article>
      <article class="page-card"><p class="kicker">WORSHIP &amp; VIDEO</p><h2>YouTube</h2><p>Visit the official DASSL channel for worship and church videos.</p><button class="quiet-button" type="button" data-open="youtube">Open YouTube <span aria-hidden="true">→</span></button></article>
    </section>`;
}

function aboutPage() {
  return `
    <section class="content-grid">
      <article class="page-card">
        <p class="kicker">DAVAO APO SANDAWA SARILI LANGIS CHURCH</p><h2>Ama, Bata, Ispirito</h2>
        <p>This desktop hub brings together church website links, worship, community, maps, and gallery downloads in one place.</p>
        <div class="stat-row"><div class="stat-chip"><strong>8:30 AM</strong><span>Sunday worship</span></div><div class="stat-chip"><strong>2:00 PM</strong><span>Sunday worship</span></div><div class="stat-chip"><strong>Local</strong><span>Gallery previews</span></div></div>
      </article>
      <article class="page-card">
        <p class="kicker">CHURCH DETAILS</p><h2>About &amp; SEC information</h2>
        <p>For official church details, policies, and registration information, open the existing About page.</p>
        <button class="primary-button" type="button" data-open="about">Open About page <span aria-hidden="true">→</span></button>
        <div class="notice-panel space-top"><span aria-hidden="true">◇</span><span>Privacy or photo-removal requests can be sent through DASSLChat.</span></div>
        <button class="quiet-button space-top-small" type="button" data-open="chat">Contact through DASSLChat</button>
      </article>
    </section>`;
}

const pageRenderers = {
  dashboard: dashboardPage,
  watch: watchPage,
  churches: churchesPage,
  media: mediaPage,
  chat: chatPage,
  sites: sitesPage,
  about: aboutPage
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3600);
}

function navigate(page) {
  if (!pageRenderers[page]) return;
  pageTitle.textContent = pageNames[page];
  pageEyebrow.textContent = pageEyebrows[page];
  content.innerHTML = pageRenderers[page]();
  document.querySelectorAll(".nav-item[data-page]").forEach((item) => {
    const active = item.dataset.page === page;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  document.querySelector(".content-scroll").scrollTop = 0;
  loadGalleryImages();
  if (page === "media") void loadGalleryLibrary();
}

async function loadGalleryImages() {
  const images = [...content.querySelectorAll("img[data-gallery-image]"), ...document.querySelectorAll(".brand-logo[data-gallery-image]")];
  await Promise.all(images.map(async (image) => {
    try {
      image.src = await desktop.getGalleryImageUrl(image.dataset.galleryImage);
    } catch (error) {
      console.error("Could not load bundled gallery image.", error);
      image.classList.add("image-unavailable");
    }
  }));
}

function updateClock() {
  const now = new Date();
  document.querySelector("#localTime").textContent = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(now);
  document.querySelector("#announcementTime").textContent = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).format(now);
  document.querySelector("#announcementDate").textContent = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(now);
}

function updateConnectionStatus() {
  const status = document.querySelector("#syncStatus");
  const label = document.querySelector("#syncStatusText");
  const offlineMode = document.querySelector("#offlineToggle").checked;
  status.classList.toggle("offline", offlineMode || !navigator.onLine);
  label.textContent = offlineMode ? "Offline mode" : navigator.onLine ? "Online" : "Offline";
}

async function openDestination(key) {
  const url = destinations[key];
  if (!url) {
    showToast("That church link is not available.");
    return;
  }
  if (document.querySelector("#offlineToggle").checked || !navigator.onLine) {
    showToast("This link needs an internet connection. Your local dashboard and gallery are still available.");
    return;
  }
  try {
    await desktop.openInternal(url);
  } catch (error) {
    console.error("Could not open the church link.", error);
    showToast(`Could not open the link: ${error.message}`);
  }
}

async function download(kind, imageKey = "fellowship") {
  try {
    const result = kind === "album" ? await desktop.downloadAlbum() : await desktop.downloadPicture(imageKey);
    if (!result.saved) {
      showToast("Download cancelled.");
      return;
    }
    showToast(kind === "album"
      ? `Saved ${result.count} Fellowship 2026 photos.`
      : "Gallery picture saved.");
  } catch (error) {
    console.error("Could not save gallery content.", error);
    showToast(`Could not save gallery content: ${error.message}`);
  }
}

async function downloadGalleryPhoto(photoId) {
  try {
    const result = await desktop.downloadPicture(photoId);
    showToast(result.saved ? "Gallery picture saved." : "Download cancelled.");
  } catch (error) {
    console.error("Could not save gallery picture.", error);
    showToast(`Could not save gallery picture: ${error.message}`);
  }
}

async function downloadGalleryAlbum(albumId) {
  try {
    const result = await desktop.downloadAlbum(albumId);
    showToast(result.saved
      ? `Saved ${result.count} ${result.album} photos.`
      : "Download cancelled.");
  } catch (error) {
    console.error("Could not save gallery album.", error);
    showToast(`Could not save gallery album: ${error.message}`);
  }
}

function runSearch(query) {
  const normalized = query.trim().toLocaleLowerCase();
  searchResults.replaceChildren();
  if (!normalized) {
    searchResults.hidden = true;
    return;
  }
  const matches = searchItems.filter((item) => item.label.toLocaleLowerCase().includes(normalized)).slice(0, 6);
  if (matches.length === 0) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    empty.textContent = "No matching pages or links.";
    searchResults.append(empty);
  } else {
    matches.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-result";
      const label = document.createElement("span");
      label.textContent = item.label;
      const kind = document.createElement("small");
      kind.textContent = item.kind;
      button.append(label, kind);
      button.addEventListener("click", () => {
        searchResults.hidden = true;
        searchInput.value = "";
        if (item.page) navigate(item.page);
        else void openDestination(item.open);
      });
      searchResults.append(button);
    });
  }
  searchResults.hidden = false;
}

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("button") : null;
  if (!target) return;
  if (target.dataset.page) navigate(target.dataset.page);
  if (target.dataset.open) void openDestination(target.dataset.open);
  if (target.dataset.download) void download(target.dataset.download, target.dataset.downloadImage);
  if (target.dataset.galleryPhotoId) void downloadGalleryPhoto(target.dataset.galleryPhotoId);
  if (target.dataset.galleryAlbumId) void downloadGalleryAlbum(target.dataset.galleryAlbumId);
  if (target.dataset.action === "notifications") {
    showToast("Sunday Worship Service: 8:30 AM & 2:00 PM. Check the church website for the latest announcements.");
  }
  if (target.dataset.windowAction === "minimize") desktop.minimize();
  if (target.dataset.windowAction === "maximize") desktop.toggleMaximize();
});

document.querySelector(".close-window").addEventListener("click", () => desktop.close());
document.querySelector("#offlineToggle").addEventListener("change", (event) => {
  localStorage.setItem("dassl-offline-mode", String(event.target.checked));
  updateConnectionStatus();
  showToast(event.target.checked ? "Offline mode enabled. External links are paused." : "Offline mode disabled.");
});

document.querySelector("#offlineToggle").checked = localStorage.getItem("dassl-offline-mode") === "true";
updateConnectionStatus();
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
searchInput.addEventListener("input", () => runSearch(searchInput.value));
searchInput.addEventListener("focus", () => runSearch(searchInput.value));
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    searchResults.hidden = true;
    searchInput.blur();
  }
  if (event.key === "ArrowDown") searchResults.querySelector(".search-result")?.focus();
});
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
    searchInput.select();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".global-search-wrap")) searchResults.hidden = true;
});

desktop.onMaximizeState((isMaximized) => {
  const button = document.querySelector("#maximizeButton");
  button.textContent = isMaximized ? "▣" : "□";
  button.setAttribute("aria-label", isMaximized ? "Restore" : "Maximize");
});

updateClock();
setInterval(updateClock, 1000);
navigate("dashboard");
