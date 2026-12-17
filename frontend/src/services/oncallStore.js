const defaults = {
  engineers: [],
  schedules: [],
  alerts: []
};

export function getData() {
  try {
    const saved = localStorage.getItem("phoenix-oncall");

    return saved ? JSON.parse(saved) : defaults;
  } catch {
    return defaults;
  }
}

export function saveData(data) {
  localStorage.setItem(
    "phoenix-oncall",
    JSON.stringify(data)
  );

  window.dispatchEvent(new Event("phoenix-data-updated"));
}