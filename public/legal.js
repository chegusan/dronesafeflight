// Clears everything DroneSafeFlight stores in this browser (preferences + offline shell cache).
document.getElementById("clear")?.addEventListener("click", async () => {
  const out = document.getElementById("clear-status");
  try {
    localStorage.removeItem("dsf.preferences.v1");
    if ("caches" in window)
      for (const name of await caches.keys())
        if (name.startsWith("dsf-shell-")) await caches.delete(name);
    if ("serviceWorker" in navigator)
      for (const reg of await navigator.serviceWorker.getRegistrations())
        await reg.unregister();
    out.textContent =
      "Done. All DroneSafeFlight data stored in this browser was removed.";
  } catch {
    out.textContent =
      "Could not clear storage. Use your browser's site data settings instead.";
  }
});
