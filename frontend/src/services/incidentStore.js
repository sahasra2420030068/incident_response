const KEY = "phoenix-incidents";

export function getIncidents() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveIncidents(incidents) {
  localStorage.setItem(KEY, JSON.stringify(incidents));

  window.dispatchEvent(
    new Event("phoenix-data-updated")
  );
}