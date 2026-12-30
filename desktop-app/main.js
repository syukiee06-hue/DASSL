"use strict";

const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const imagePaths = {
  logo: "mount-apo-icon.png",
  mountain: "landscape.jpg",
  worship: "worship.jpg",
  fellowship: path.join("fellowship-2026", "IMG20261224073759.jpg"),
  giladan: "activities.jpg",
  sabang: "worship.jpg",
  church: "church.jpg",
  event: "event.jpg"
};
const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const galleryCollections = [
  {
    id: "church-gallery",
    developmentPath: path.join(__dirname, "..", "images", "gallery"),
    packagedPath: "gallery/Church Gallery",
    recursive: true,
    omitRootDirectory: true,
    titleForDirectory: (directory) => {
      if (!directory) return "Featured Gallery";
      if (directory === "fellowship-2026") return "FELLOWSHIP 2026";
      if (directory.endsWith("/Youthcamp")) return "Youthcamp";
      return path.posix.basename(directory);
    }
  },
  {
    id: "ambanza-fellowship",
    developmentPath: path.join(__dirname, "..", "assets", "Fellowship-Ambanza 4", "Ambanza 5 PHoto"),
    packagedPath: "gallery/Fellowship Ambanza 4",
    title: "Fellowship (Ambanza 4)"
  },
  {
    id: "giladan",
    developmentPath: path.join(__dirname, "..", "assets", "Sandawa"),
    packagedPath: "gallery/Giladan",
    title: "Giladan"
  },
  {
    id: "apo-adok",
    developmentPath: path.join(__dirname, "..", "images"),
    packagedPath: "gallery/Apo Adok Puroc",
    title: "Apo Adok Puroc",
    filenames: ["former president.jpeg", "apo-adoc-puroc-photo-2.jpg"]
  }
];

let mainWindow;

function getResourcePath(relativePath) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, relativePath);
  }
  return path.join(__dirname, "..", relativePath);
}

function createWindow(options = {}) {
  const window = new BrowserWindow({
    width: options.width || 1540,
    height: options.height || 980,
    minWidth: options.minWidth || 1180,
    minHeight: options.minHeight || 760,
    title: options.title || "DASSL Desktop Hub",
    icon: getImagePath("logo"),
    backgroundColor: "#11161B",
    frame: options.frame ?? false,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      ...(options.preload ? { preload: options.preload } : {})
    }
  });

  window.once("ready-to-show", () => window.show());
  return window;
}

function createMainWindow() {
  mainWindow = createWindow({ preload: path.join(__dirname, "preload.js") });
  mainWindow.loadFile(path.join(__dirname, "index.html"));

  mainWindow.on("maximize", () => {
    mainWindow.webContents.send("window:maximize-state", true);
  });
  mainWindow.on("unmaximize", () => {
    mainWindow.webContents.send("window:maximize-state", false);
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function parseSecureUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("The link is not a valid URL.");
  }
  if (url.protocol !== "https:") {
    throw new Error("Only secure HTTPS links can open in the app.");
  }
  return url;
}

function openInternalWindow(rawUrl, parent = mainWindow) {
  const url = parseSecureUrl(rawUrl);
  const browserWindow = createWindow({
    width: 1180,
    height: 820,
    minWidth: 900,
    minHeight: 620,
    title: `DASSL Desktop Hub — ${url.hostname}`,
    frame: true
  });
  if (parent && !parent.isDestroyed()) {
    browserWindow.setParentWindow(parent);
  }
  browserWindow.setMenuBarVisibility(false);
  browserWindow.webContents.setWindowOpenHandler(({ url: popupUrl }) => {
    try {
      parseSecureUrl(popupUrl);
      openInternalWindow(popupUrl, browserWindow);
    } catch (error) {
      console.warn("Blocked a pop-up link.", error.message);
    }
    return { action: "deny" };
  });
  browserWindow.webContents.on("will-navigate", (event, destination) => {
    try {
      parseSecureUrl(destination);
    } catch {
      event.preventDefault();
    }
  });
  browserWindow.loadURL(url.href);
}

function getGalleryRoot() {
  return app.isPackaged
    ? getResourcePath(path.join("gallery", "Church Gallery"))
    : path.join(__dirname, "..", "images", "gallery");
}

function getImagePath(key) {
  if (!Object.hasOwn(imagePaths, key)) {
    throw new Error("That gallery image is not available.");
  }
  const relativePath = imagePaths[key];
  if (key === "logo") {
    return app.isPackaged
      ? getResourcePath(relativePath)
      : path.join(__dirname, "..", "assets", relativePath);
  }
  return path.join(getGalleryRoot(), relativePath);
}

function getCollectionRoot(collection) {
  return app.isPackaged
    ? path.join(process.resourcesPath, collection.packagedPath)
    : collection.developmentPath;
}

async function collectImageFiles(directory, recursive, relativeDirectory = "") {
  const entries = (await fs.readdir(directory, { withFileTypes: true }))
    .sort((left, right) => left.name.localeCompare(right.name));
  const files = [];
  for (const entry of entries) {
    const relativePath = relativeDirectory
      ? path.posix.join(relativeDirectory, entry.name)
      : entry.name;
    const absolutePath = path.join(directory, entry.name);
    if (entry.isFile() && imageExtensions.has(path.extname(entry.name).toLowerCase())
        && !/-thumbnail\.(jpe?g|png|webp)$/i.test(entry.name)) {
      files.push({ relativePath, absolutePath });
    } else if (recursive && entry.isDirectory()) {
      files.push(...await collectImageFiles(absolutePath, true, relativePath));
    }
  }
  return files;
}

async function listGalleryCatalog() {
  const albums = [];
  for (const collection of galleryCollections) {
    const root = getCollectionRoot(collection);
    let files;
    if (collection.filenames) {
      files = await Promise.all(collection.filenames.map(async (filename) => ({
        relativePath: filename,
        absolutePath: path.join(root, filename)
      })));
      files = await Promise.all(files.map(async (file) => {
        const stats = await fs.stat(file.absolutePath);
        if (!stats.isFile()) throw new Error(`Gallery photo is unavailable: ${file.relativePath}`);
        return file;
      }));
    } else {
      files = await collectImageFiles(root, collection.recursive === true);
    }

    const groupedFiles = new Map();
    for (const file of files) {
      const directory = collection.titleForDirectory
        ? path.posix.dirname(file.relativePath) === "."
          ? ""
          : path.posix.dirname(file.relativePath)
        : "";
      if (collection.omitRootDirectory && !directory) continue;
      const id = `${collection.id}::${directory || "."}`;
      const title = collection.titleForDirectory
        ? collection.titleForDirectory(directory)
        : collection.title;
      const album = groupedFiles.get(id) || { id, title, images: [] };
      album.images.push({
        id: `${collection.id}::${file.relativePath}`,
        name: path.basename(file.relativePath),
        url: pathToFileURL(file.absolutePath).href,
        sourcePath: file.absolutePath
      });
      groupedFiles.set(id, album);
    }
    albums.push(...groupedFiles.values());
  }
  return albums;
}

async function getGalleryPhoto(photoId) {
  if (typeof photoId === "string" && Object.hasOwn(imagePaths, photoId) && photoId !== "logo") {
    return {
      name: path.basename(getImagePath(photoId)),
      sourcePath: getImagePath(photoId)
    };
  }
  if (typeof photoId !== "string") {
    throw new Error("Choose a gallery photo to download.");
  }
  const photo = (await listGalleryCatalog())
    .flatMap((album) => album.images)
    .find((image) => image.id === photoId);
  if (!photo) {
    throw new Error("That gallery photo is not available.");
  }
  return photo;
}

ipcMain.on("window:minimize", (event) => {
  BrowserWindow.fromWebContents(event.sender)?.minimize();
});

ipcMain.on("window:toggle-maximize", (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (!window) return;
  if (window.isMaximized()) {
    window.unmaximize();
  } else {
    window.maximize();
  }
});

ipcMain.on("window:close", (event) => {
  BrowserWindow.fromWebContents(event.sender)?.close();
});

ipcMain.handle("links:open-internal", (event, rawUrl) => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) {
    throw new Error("Only the desktop dashboard can open links.");
  }
  openInternalWindow(rawUrl);
  return true;
});

ipcMain.handle("gallery:image-url", (event, key) => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) {
    throw new Error("Only the desktop dashboard can load gallery images.");
  }
  return pathToFileURL(getImagePath(key)).href;
});

ipcMain.handle("gallery:list", async (event) => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) {
    throw new Error("Only the desktop dashboard can list gallery content.");
  }
  return (await listGalleryCatalog()).map((album) => ({
    id: album.id,
    title: album.title,
    count: album.images.length,
    images: album.images.map(({ id, name, url }) => ({ id, name, url }))
  }));
});

ipcMain.handle("gallery:download-picture", async (event, photoId = "fellowship") => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) {
    throw new Error("Only the desktop dashboard can save gallery images.");
  }
  const photo = await getGalleryPhoto(photoId);
  const result = await dialog.showSaveDialog(mainWindow, {
    title: "Save a DASSL gallery picture",
    defaultPath: photo.name,
    filters: [{ name: "Image", extensions: [...imageExtensions].map((extension) => extension.slice(1)) }]
  });
  if (result.canceled || !result.filePath) return { saved: false };
  await fs.copyFile(photo.sourcePath, result.filePath);
  return { saved: true, name: photo.name };
});

ipcMain.handle("gallery:download-album", async (event, albumId = "church-gallery::fellowship-2026") => {
  if (BrowserWindow.fromWebContents(event.sender) !== mainWindow) {
    throw new Error("Only the desktop dashboard can save gallery albums.");
  }
  const album = (await listGalleryCatalog()).find((item) => item.id === albumId);
  if (!album) {
    throw new Error("That gallery album is not available.");
  }
  const result = await dialog.showOpenDialog(mainWindow, {
    title: `Choose a folder for ${album.title}`,
    properties: ["openDirectory", "createDirectory"]
  });
  if (result.canceled || result.filePaths.length === 0) return { saved: false };

  const safeAlbumName = album.title.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim();
  const destinationDirectory = path.join(result.filePaths[0], safeAlbumName);
  await fs.mkdir(destinationDirectory, { recursive: true });
  for (const photo of album.images) {
    await fs.copyFile(
      photo.sourcePath,
      path.join(destinationDirectory, photo.name)
    );
  }
  return { saved: true, count: album.images.length, album: album.title };
});

app.whenReady().then(() => {
  createMainWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
