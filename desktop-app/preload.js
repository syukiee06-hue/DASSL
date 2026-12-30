"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("dasslDesktop", Object.freeze({
  minimize: () => ipcRenderer.send("window:minimize"),
  toggleMaximize: () => ipcRenderer.send("window:toggle-maximize"),
  close: () => ipcRenderer.send("window:close"),
  openInternal: (url) => ipcRenderer.invoke("links:open-internal", url),
  getGalleryImageUrl: (key) => ipcRenderer.invoke("gallery:image-url", key),
  listGallery: () => ipcRenderer.invoke("gallery:list"),
  downloadPicture: (key) => ipcRenderer.invoke("gallery:download-picture", key),
  downloadAlbum: (albumId) => ipcRenderer.invoke("gallery:download-album", albumId),
  onMaximizeState: (callback) => {
    const listener = (_event, isMaximized) => callback(isMaximized);
    ipcRenderer.on("window:maximize-state", listener);
    return () => ipcRenderer.removeListener("window:maximize-state", listener);
  }
}));
