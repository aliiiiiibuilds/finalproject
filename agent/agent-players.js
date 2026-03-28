    const API_URL = "http://localhost:3000";
const agent = JSON.parse(localStorage.getItem("rme_agent"));

if (!agent) {
  window.location.href = "agent-login.html";
}

const playersList = document.getElementById("playersList");
const createPlayerForm = document.getElementById("createPlayerForm");
const createPlayerMessage = document.getElementById("createPlayerMessage");
const agentLogoutBtn = document.getElementById("agentLogoutBtn");

async function loadPlayers() {
  try {
    const res = await fetch(`${API_URL}/agent/players`);
    const players = await res.json();

    playersList.innerHTML = "";
    console.log(players);

    players.forEach((player) => {
      const wrapper = document.createElement("div");
      wrapper.className = "player-box";
      wrapper.style.padding = "10px";
      wrapper.style.marginBottom = "10px";

      wrapper.innerHTML = `
        <p><strong>Username:</strong> ${player.username}</p>
        <p><strong>Status:</strong> ${player.locked ? "Locked" : "Unlocked"}</p>
        <p><strong>Created By Agent:</strong> ${player.createdByAgent ? "Yes" : "No"}</p>
        <button data-id="${player.id}">
          ${player.locked ? "Unlock" : "Lock"}
        </button>
      `;

      const button = wrapper.querySelector("button");
      button.addEventListener("click", async () => {
        await togglePlayerLock(player.id);
      });

      playersList.appendChild(wrapper);
    });
  } catch (error) {
    playersList.innerHTML = "<p>Could not load players.</p>";
  }
}

async function togglePlayerLock(userId) {
  try {
    const res = await fetch(`${API_URL}/agent/players/toggle-lock`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ userId })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Could not update player");
      return;
    }

    loadPlayers();
  } catch (error) {
    alert("Cannot connect to server");
  }
}

createPlayerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("newUsername").value.trim();
  const pin = document.getElementById("newPin").value.trim();

  try {
    const res = await fetch(`${API_URL}/agent/players/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, pin })
    });

    const data = await res.json();

    if (!res.ok) {
      createPlayerMessage.textContent = data.message || "Could not create player";
      return;
    }

    createPlayerMessage.textContent = data.message;
    createPlayerForm.reset();
    loadPlayers();
  } catch (error) {
    createPlayerMessage.textContent = "Cannot connect to server";
  }
});

if (agentLogoutBtn) {
  agentLogoutBtn.addEventListener("click", () => {
    localStorage.removeItem("rme_agent");
    window.location.href = "agent-login.html";
  });
}

loadPlayers();