const API_URL = "http://localhost:3000";

const form = document.getElementById("agentLoginForm");
const message = document.getElementById("agentMessage");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("agentUsername").value.trim();
  const password = document.getElementById("agentPassword").value.trim();

  try {
    const res = await fetch(`${API_URL}/agent/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      message.textContent = data.message || "Agent login failed";
      return;
    }

    localStorage.setItem("rme_agent", JSON.stringify(data.agent));
    window.location.href = "agent-players.html";
  } catch (error) {
    message.textContent = "Cannot connect to server";
  }
});