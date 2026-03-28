const API_URL = "http://localhost:3000";

let user = JSON.parse(localStorage.getItem("rme_user"));

if (!user) {
  window.location.href = "index.html";
}

const usernameEl = document.getElementById("username");
const statusEl = document.getElementById("status");
const lockMessageEl = document.getElementById("lockMessage");

const depositBtn = document.getElementById("depositBtn");
const redeemBtn = document.getElementById("redeemBtn");
const promosBtn = document.getElementById("promosBtn");
const livechatBtn = document.getElementById("livechatBtn");
const logoutBtn = document.getElementById("logoutBtn");

function updateUI() {
  if (usernameEl) usernameEl.textContent = user.username || "";
  if (statusEl) statusEl.textContent = user.locked ? "Locked" : "Unlocked";

  if (lockMessageEl) {
    lockMessageEl.textContent = user.locked
      ? "Contact agent through livechat to unlock your account."
      : "Account is unlocked.";
  }
}

async function refreshUser() {
  try {
    const res = await fetch(`${API_URL}/user/${user.id}`);
    const updatedUser = await res.json();

    if (!res.ok) {
      updateUI();
      return;
    }

    user = updatedUser;
    localStorage.setItem("rme_user", JSON.stringify(user));
    updateUI();
  } catch (error) {
    console.log("Could not refresh user");
    updateUI();
  }
}

if (depositBtn) {
  depositBtn.addEventListener("click", () => {
    if (user.locked) {
      alert("Your account is locked. Contact agent through livechat.");
      return;
    }
    window.location.href = "deposit.html";
  });
}

if (redeemBtn) {
  redeemBtn.addEventListener("click", () => {
    if (user.locked) {
      alert("Your account is locked. Contact agent through livechat.");
      return;
    }
    window.location.href = "redeem.html";
  });
}

if (promosBtn) {
  promosBtn.addEventListener("click", () => {
    if (user.locked) {
      alert("Your account is locked. Contact agent through livechat.");
      return;
    }
    window.location.href = "promos.html";
  });
}

if (livechatBtn) {
  livechatBtn.addEventListener("click", () => {
    window.location.href = "livechat.html";
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("rme_user");
    window.location.href = "index.html";
  });
}

updateUI();
refreshUser();
setInterval(refreshUser, 3000);