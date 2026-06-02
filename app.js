const statusEl = document.querySelector("#status");
const installBtn = document.querySelector("#installBtn");
const notifyBtn = document.querySelector("#notifyBtn");
const scheduleBtn = document.querySelector("#scheduleBtn");
const clearBtn = document.querySelector("#clearBtn");
const reminderTitle = document.querySelector("#reminderTitle");
const reminderSeconds = document.querySelector("#reminderSeconds");
const reminderList = document.querySelector("#reminderList");

let deferredInstallPrompt = null;

const reminders = JSON.parse(localStorage.getItem("reminders") || "[]");

function saveReminders() {
  localStorage.setItem("reminders", JSON.stringify(reminders));
}

function renderReminders() {
  reminderList.innerHTML = "";
  if (!reminders.length) {
    reminderList.innerHTML = "<li>No reminders yet.</li>";
    return;
  }

  reminders.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.title} — ${new Date(item.createdAt).toLocaleString()}`;
    reminderList.appendChild(li);
  });
}

function updateStatus() {
  const notificationSupport = "Notification" in window;
  const serviceWorkerSupport = "serviceWorker" in navigator;
  const permission = notificationSupport ? Notification.permission : "not supported";

  statusEl.textContent = `Notifications: ${permission}. Service worker: ${
    serviceWorkerSupport ? "supported" : "not supported"
  }.`;
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  try {
    const registration = await navigator.serviceWorker.register("./sw.js");
    console.log("Service worker registered:", registration.scope);
  } catch (error) {
    console.error("Service worker registration failed:", error);
  }
}

async function requestNotifications() {
  if (!("Notification" in window)) {
    alert("This browser does not support notifications.");
    return;
  }

  const permission = await Notification.requestPermission();
  updateStatus();

  if (permission === "granted") {
    const registration = await navigator.serviceWorker.ready;
    registration.showNotification("Notifications are on 🎉", {
      body: "Your PWA can now show notifications on this device.",
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png"
    });
  }
}

async function showReminderNotification(title) {
  const registration = await navigator.serviceWorker.ready;
  registration.showNotification(title, {
    body: "This is your scheduled test notification.",
    icon: "./icons/icon-192.png",
    badge: "./icons/icon-192.png",
    tag: "test-reminder"
  });
}

function scheduleReminder() {
  const title = reminderTitle.value.trim() || "Reminder";
  const seconds = Math.max(Number(reminderSeconds.value) || 10, 5);

  reminders.unshift({
    title,
    createdAt: Date.now(),
    seconds
  });

  saveReminders();
  renderReminders();

  if (!("Notification" in window) || Notification.permission !== "granted") {
    alert("Please enable notifications first.");
    return;
  }

  statusEl.textContent = `Reminder scheduled for ${seconds} seconds from now. Keep the app open for this starter version.`;

  setTimeout(() => {
    showReminderNotification(title);
    updateStatus();
  }, seconds * 1000);
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installBtn.classList.remove("hidden");
});

installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.classList.add("hidden");
});

notifyBtn.addEventListener("click", requestNotifications);
scheduleBtn.addEventListener("click", scheduleReminder);
clearBtn.addEventListener("click", () => {
  reminders.length = 0;
  saveReminders();
  renderReminders();
});

registerServiceWorker();
renderReminders();
updateStatus();
