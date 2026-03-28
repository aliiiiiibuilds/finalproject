const API_URL = "http://localhost:3000";
let user = JSON.parse(localStorage.getItem("rme_user"));

if (!user) {
  window.location.href = "index.html";
}

const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessage = document.getElementById("chatMessage");
const backBtn = document.getElementById("backBtn");

function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString();
}

function renderMessages(messages) {
  chatBox.innerHTML = "";

  if (!messages.length) {
    chatBox.innerHTML = "<p>No messages yet. Start the conversation.</p>";
    return;
  }

  messages.forEach((msg) => {
    const div = document.createElement("div");
    div.style.marginBottom = "10px";
    div.style.padding = "8px";
    div.style.borderRadius = "8px";
    div.style.background = msg.sender === "player" ? "#e8f0ff" : "#f2f2f2";

    div.innerHTML = `
      <strong>${msg.sender === "player" ? "You" : "Agent"}:</strong>
      ${msg.message}
      <div style="font-size:12px; opacity:0.7; margin-top:4px;">
        ${formatTime(msg.createdAt)}
      </div>
    `;

    chatBox.appendChild(div);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

async function loadMessages() {
  try {
    const res = await fetch(`${API_URL}/chat/${user.id}`);
    const data = await res.json();

    if (!res.ok) {
      chatMessage.textContent = data.message || "Could not load chat";
      return;
    }

    renderMessages(data);
  } catch (error) {
    chatMessage.textContent = "Cannot connect to server";
  }
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const message = chatInput.value.trim();

  if (!message) return;

  try {
    const res = await fetch(`${API_URL}/chat/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        playerId: user.id,
        sender: "player",
        message
      })
    });

    const data = await res.json();

    if (!res.ok) {
      chatMessage.textContent = data.message || "Could not send message";
      return;
    }

    chatInput.value = "";
    chatMessage.textContent = "";
    loadMessages();
  } catch (error) {
    chatMessage.textContent = "Cannot connect to server";
  }
});

if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "dashboard.html";
  });
}

loadMessages();
setInterval(loadMessages, 2000);
