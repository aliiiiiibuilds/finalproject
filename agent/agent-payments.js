const API_URL = "http://localhost:3000";
const agent = JSON.parse(localStorage.getItem("rme_agent"));

if (!agent) {
  window.location.href = "agent-login.html";
}

const paymentMessage = document.getElementById("paymentMessage");
const agentLogoutBtn = document.getElementById("agentLogoutBtn");

const depositChimeForm = document.getElementById("depositChimeForm");
const depositCashappForm = document.getElementById("depositCashappForm");
const redeemChimeForm = document.getElementById("redeemChimeForm");
const redeemCashappForm = document.getElementById("redeemCashappForm");

async function loadPaymentMethods() {
  try {
    const res = await fetch(`${API_URL}/payment-methods`);
    const data = await res.json();

    if (!res.ok) {
      paymentMessage.textContent = data.message || "Could not load payment methods";
      return;
    }

    document.getElementById("depositChimeTag").value = data.deposit?.chime?.tag || "";
    document.getElementById("depositChimeQr").value = data.deposit?.chime?.qr || "";

    document.getElementById("depositCashappTag").value = data.deposit?.cashapp?.tag || "";
    document.getElementById("depositCashappQr").value = data.deposit?.cashapp?.qr || "";

    document.getElementById("redeemChimeTag").value = data.redeem?.chime?.tag || "";
    document.getElementById("redeemChimeQr").value = data.redeem?.chime?.qr || "";

    document.getElementById("redeemCashappTag").value = data.redeem?.cashapp?.tag || "";
    document.getElementById("redeemCashappQr").value = data.redeem?.cashapp?.qr || "";
  } catch (error) {
    paymentMessage.textContent = "Cannot connect to server";
  }
}

async function updatePaymentMethod(type, method, tag, qr) {
  try {
    const res = await fetch(`${API_URL}/agent/payment-methods/update`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ type, method, tag, qr })
    });

    const data = await res.json();

    if (!res.ok) {
      paymentMessage.textContent = data.message || "Could not update payment method";
      return;
    }

    paymentMessage.textContent = data.message;
    loadPaymentMethods();
  } catch (error) {
    paymentMessage.textContent = "Cannot connect to server";
  }
}

depositChimeForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const tag = document.getElementById("depositChimeTag").value.trim();
  const qr = document.getElementById("depositChimeQr").value.trim();

  await updatePaymentMethod("deposit", "chime", tag, qr);
});

depositCashappForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const tag = document.getElementById("depositCashappTag").value.trim();
  const qr = document.getElementById("depositCashappQr").value.trim();

  await updatePaymentMethod("deposit", "cashapp", tag, qr);
});

redeemChimeForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const tag = document.getElementById("redeemChimeTag").value.trim();
  const qr = document.getElementById("redeemChimeQr").value.trim();

  await updatePaymentMethod("redeem", "chime", tag, qr);
});

redeemCashappForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const tag = document.getElementById("redeemCashappTag").value.trim();
  const qr = document.getElementById("redeemCashappQr").value.trim();

  await updatePaymentMethod("redeem", "cashapp", tag, qr);
});

if (agentLogoutBtn) {
  agentLogoutBtn.addEventListener("click", () => {
    localStorage.removeItem("rme_agent");
    window.location.href = "agent-login.html";
  });
}

loadPaymentMethods();