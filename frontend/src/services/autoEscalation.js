import { getData, saveData } from "./oncallStore";

const ESCALATION_TIME = 30000;

export function checkAutoEscalation() {
  const data = getData();
  const now = Date.now();

  let changed = false;

  const alerts = data.alerts.map(item => {
    if (item.status !== "Pending") {
      return item;
    }

    const elapsed =
      now - new Date(item.createdAt).getTime();

    if (elapsed < ESCALATION_TIME) {
      return item;
    }

    const backup = data.engineers.find(
      e => e.id === item.backup && e.available
    );

    if (!backup || item.assignedTo === backup.id) {
      return item;
    }

    changed = true;

    return {
      ...item,
      assignedTo: backup.id,
      assignedName: backup.name,
      status: "Escalated",
      escalationType: "Automatic",
      escalatedAt: new Date().toISOString()
    };
  });

  if (changed) {
    saveData({
      ...data,
      alerts
    });
  }
}