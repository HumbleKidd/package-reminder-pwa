// Register Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js')
    .then(() => console.log('Service Worker registered'))
    .catch(err => console.log('SW registration failed', err));
}

const packageNameInput = document.getElementById('packageName');
const trackingInput = document.getElementById('tracking');
const reminderTimeInput = document.getElementById('reminderTime');
const addBtn = document.getElementById('addBtn');
const testBtn = document.getElementById('testBtn');
const enableBtn = document.getElementById('enableBtn');
const status = document.getElementById('status');
const list = document.getElementById('list');

let reminders = JSON.parse(localStorage.getItem('reminders') || '[]');

function updateStatus(msg) {
  status.textContent = msg;
}

function renderList() {
  list.innerHTML = '';
  reminders.forEach((r, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${r.name}</strong><br>
      ${r.tracking ? 'Tracking: ' + r.tracking + '<br>' : ''}
      Reminder: ${new Date(r.time).toLocaleString()}
      <button onclick="deleteReminder(${i})" style="width:auto;margin-top:8px;background:#ccc;color:#333;">Delete</button>`;
    list.appendChild(li);
  });
}

function deleteReminder(index) {
  reminders.splice(index, 1);
  localStorage.setItem('reminders', JSON.stringify(reminders));
  renderList();
}

function requestPermission() {
  if (!('Notification' in window)) {
    updateStatus('Notifications not supported');
    return;
  }
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      updateStatus('Notifications enabled! Add to Home Screen for best experience.');
    } else {
      updateStatus('Permission denied');
    }
  });
}

function showNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: 'icon-192.png' });
    // Also try via SW for background
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SHOW_NOTIFICATION',
        title,
        body
      });
    }
  } else {
    updateStatus('Enable notifications first');
  }
}

enableBtn.addEventListener('click', requestPermission);

testBtn.addEventListener('click', () => {
  showNotification('📦 Package Reminder', 'This is a test notification! It works even in background once installed as PWA.');
});

addBtn.addEventListener('click', () => {
  const name = packageNameInput.value.trim();
  const tracking = trackingInput.value.trim();
  const time = reminderTimeInput.value;
  if (!name || !time) {
    updateStatus('Please enter name and reminder time');
    return;
  }
  const reminder = { name, tracking, time };
  reminders.push(reminder);
  localStorage.setItem('reminders', JSON.stringify(reminders));
  renderList();
  packageNameInput.value = '';
  trackingInput.value = '';
  reminderTimeInput.value = '';
  updateStatus('Reminder saved!');

  // Schedule (for demo: if soon, use timeout; for real long-term use push server)
  const delay = new Date(time) - new Date();
  if (delay > 0 && delay < 24 * 60 * 60 * 1000) { // within 24h for demo reliability
    setTimeout(() => {
      showNotification(`📦 ${name}`, tracking ? `Tracking: ${tracking} - Time to check!` : 'Time to check your package!');
    }, delay);
  }
});

// Check past due on load
function checkDue() {
  const now = new Date();
  reminders.forEach(r => {
    if (new Date(r.time) <= now && !r.notified) {
      showNotification(`📦 ${r.name}`, 'Your package reminder is due!');
      r.notified = true;
    }
  });
  localStorage.setItem('reminders', JSON.stringify(reminders));
}

renderList();
checkDue();

// Periodic check while open
setInterval(checkDue, 60000);
