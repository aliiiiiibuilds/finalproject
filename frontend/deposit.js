const API_URL = "http://localhost:3000";

let user = JSON.parse(localStorage.getItem("rme_user"));

if (!user) {
  window.location.href = "index.html";
}

const backBtn = document.getElementById("backBtn");
const chimeBtn = document.getElementById("chimeBtn");
const cashappBtn = document.getElementById("cashappBtn");
const paymentDisplay = document.getElementById("paymentDisplay");
const methodTitle = document.getElementById("methodTitle");
const paymentTag = document.getElementById("paymentTag");
const paymentQr = document.getElementById("paymentQr");
const depositMessage = document.getElementById("depositMessage");

let paymentMethods = null;

async function loadPaymentMethods() {
  try {
    const res = await fetch(`${API_URL}/payment-methods`);
    const data = await res.json();

    if (!res.ok) {
      depositMessage.textContent = data.message || "Could not load payment methods";
      return;
    }

    paymentMethods = data;
  } catch (error) {
    depositMessage.textContent = "Cannot connect to server";
  }
}

function showMethod(methodKey) {
  if (user.locked) {
    alert("Your account is locked. Contact agent through livechat.");
    window.location.href = "dashboard.html";
    return;
  }

  if (!paymentMethods || !paymentMethods.deposit || !paymentMethods.deposit[methodKey]) {
    depositMessage.textContent = "Payment method not found";
    return;
  }

  const method = paymentMethods.deposit[methodKey];

  methodTitle.textContent = `Deposit with ${methodKey === "cashapp" ? "Cash App" : "Chime"}`;
  paymentTag.textContent = method.tag || "Not set yet";

  if (method.qr) {
    paymentQr.src = method.qr;
    paymentQr.style.display = "block";
  } else {
    paymentQr.style.display = "none";
  }

  paymentDisplay.style.display = "block";
}

if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "dashboard.html";
  });
}

if (chimeBtn) {
  chimeBtn.addEventListener("click", () => {
    showMethod("chime");
  });
}

if (cashappBtn) {
  cashappBtn.addEventListener("click", () => {
    showMethod("cashapp");
  });
}

loadPaymentMethods();