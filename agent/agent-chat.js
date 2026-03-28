const API_URL = "http://localhost:3000";
const agent = JSON.parse(localStorage.getItem("rme_agent"));

if (!agent) {
  window.location.href = "agent-login.html";
}

const playersList = document.getElementById("playersList");
const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessage = document.getElementById("chatMessage");
const chatTitle = document.getElementById("chatTitle");
const agentLogoutBtn = document.getElementById("agentLogoutBtn");

let selectedPlayer = null;

function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString();
}

function renderMessages(messages) {
  chatBox.innerHTML = "";

  if (!messages.length) {
    chatBox.innerHTML = "<p>No messages yet.</p>";
    return;
  }

  messages.forEach((msg) => {
    const div = document.createElement("div");
    div.style.marginBottom = "10px";
    div.style.padding = "8px";
    div.style.borderRadius = "8px";
    div.style.background = msg.sender === "agent" ? "#e8f0ff" : "#f2f2f2";

    div.innerHTML = `
      <strong>${msg.sender === "agent" ? "You" : "Player"}:</strong>
      ${msg.message}
      <div style="font-size:12px; opacity:0.7; margin-top:4px;">
        ${formatTime(msg.createdAt)}
      </div>
    `;

    chatBox.appendChild(div);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

async function loadPlayers() {
  try {
    const res = await fetch(`${API_URL}/agent/chat/players`);
    const data = await res.json();

    if (!res.ok) {
      playersList.innerHTML = "<p>Could not load players</p>";
      return;
    }

    playersList.innerHTML = "";

    data.forEach((player) => {
      const div = document.createElement("div");
      div.style.border = "1px solid #ddd";
      div.style.padding = "10px";
      div.style.marginBottom = "10px";
      div.style.cursor = "pointer";

      div.innerHTML = `
        <strong>${player.username}</strong><br>
        <small>Status: ${player.locked ? "Locked" : "Unlocked"}</small><br>
        <small>${player.lastMessage || "No messages yet"}</small>
      `;

      div.addEventListener("click", () => {
        selectedPlayer = player;
        chatTitle.textContent = `Chat with ${player.username}`;
        loadMessages();
      });

      playersList.appendChild(div);
    });
  } catch (error) {
    playersList.innerHTML = "<p>Cannot connect to server</p>";
  }
}

async function loadMessages() {
  if (!selectedPlayer) return;

  try {
    const res = await fetch(`${API_URL}/chat/${selectedPlayer.id}`);
    const data = await res.json();

    if (!res.ok) {
      chatMessage.textContent = data.message || "Could not load messages";
      return;
    }

    renderMessages(data);
  } catch (error) {
    chatMessage.textContent = "Cannot connect to server";
  }
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!selectedPlayer) {
    chatMessage.textContent = "Select a player first";
    return;
  }

  const message = chatInput.value.trim();

  if (!message) return;

  try {
    const res = await fetch(`${API_URL}/chat/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        playerId: selectedPlayer.id,
        sender: "agent",
        message
      })
    });

    const data = await res.json();

    if (!res.ok) {
      chatMessage.textContent = data.message || "Could not send reply";
      return;
    }

    chatInput.value = "";
    chatMessage.textContent = "";
    loadMessages();
    loadPlayers();
  } catch (error) {
    chatMessage.textContent = "Cannot connect to server";
  }
});

if (agentLogoutBtn) {
  agentLogoutBtn.addEventListener("click", () => {
    localStorage.removeItem("rme_agent");
    window.location.href = "agent-login.html";
  });
}

loadPlayers();
setInterval(() => {
  loadPlayers();
  loadMessages();
}, 2000);