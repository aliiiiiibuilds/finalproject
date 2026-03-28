const API_URL = "http://localhost:3000";

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const messageBox = document.getElementById("messageBox");

function showMessage(text, type = "success") {
  messageBox.textContent = text;
  messageBox.className = `message-box ${type}`;
}

function hideMessage() {
  messageBox.textContent = "";
  messageBox.className = "message-box hidden";
}

loginTab.addEventListener("click", () => {
  loginTab.classList.add("active");
  signupTab.classList.remove("active");
  loginForm.classList.add("active");
  signupForm.classList.remove("active");
  hideMessage();
});

signupTab.addEventListener("click", () => {
  signupTab.classList.add("active");
  loginTab.classList.remove("active");
  signupForm.classList.add("active");
  loginForm.classList.remove("active");
  hideMessage();
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  const username = document.getElementById("loginUsername").value.trim();
  const pin = document.getElementById("loginPin").value.trim();

  if (!username || !pin) {
    showMessage("Please enter username and PIN.", "error");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, pin })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Login failed.", "error");
      return;
    }

    localStorage.setItem("rme_user", JSON.stringify(data.user));
    window.location.href = "dashboard.html";
  } catch (err) {
    showMessage("Cannot connect to server.", "error");
  }
});

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  const username = document.getElementById("signupUsername").value.trim();
  const pin = document.getElementById("signupPin").value.trim();
  const repeatPin = document.getElementById("signupPinRepeat").value.trim();

  if (!username || !pin || !repeatPin) {
    showMessage("Please fill all fields.", "error");
    return;
  }

  if (pin !== repeatPin) {
    showMessage("PINs do not match.", "error");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, pin })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Signup failed.", "error");
      return;
    }

    showMessage("Account created. You can now log in.", "success");
    signupForm.reset();
    loginTab.click();
  } catch (err) {
    showMessage("Cannot connect to server.", "error");
  }
});