const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const usersFilePath = path.join(__dirname, "data", "users.json");
const agentFilePath = path.join(__dirname, "data", "agent.json");
const chatsFilePath = path.join(__dirname, "data", "chats.json");
const promosFilePath = path.join(__dirname, "data", "promos.json");
const paymentMethodsFilePath = path.join(__dirname, "data", "paymentMethods.json");

function readJsonFile(filePath, fallback = []) {
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data || JSON.stringify(fallback));
  } catch (error) {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

app.get("/", (req, res) => {
  res.send("Backend is running");
});

/* =========================
   PLAYER SIGNUP
========================= */
app.post("/signup", async (req, res) => {
  try {
    const { username, pin } = req.body;

    if (!username || !pin) {
      return res.status(400).json({ message: "Username and PIN are required" });
    }

    const users = readJsonFile(usersFilePath, []);

    const existingUser = users.find(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );

    if (existingUser) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const pinHash = await bcrypt.hash(pin, 10);

    const newUser = {
      id: Date.now(),
      username,
      pinHash,
      role: "player",
      locked: true,
      createdByAgent: false,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeJsonFile(usersFilePath, users);

    return res.status(201).json({
      message: "Account created successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        locked: newUser.locked
      }
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ message: "Server error during signup" });
  }
});

/* =========================
   PLAYER LOGIN
========================= */
app.post("/login", async (req, res) => {
  try {
    const { username, pin } = req.body;

    if (!username || !pin) {
      return res.status(400).json({ message: "Username and PIN are required" });
    }

    const users = readJsonFile(usersFilePath, []);
    const user = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid username or PIN" });
    }

    const isMatch = await bcrypt.compare(pin, user.pinHash);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or PIN" });
    }

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        locked: user.locked
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error during login" });
  }
});

/* =========================
   AGENT LOGIN
========================= */
app.post("/agent/login", (req, res) => {
  try {
    const { username, password } = req.body;

    const agents = readJsonFile(agentFilePath, []);
    const agent = agents.find(
      (a) => a.username === username && a.password === password
    );

    if (!agent) {
      return res.status(401).json({ message: "Invalid agent credentials" });
    }

    return res.status(200).json({
      message: "Agent login successful",
      agent: {
        id: agent.id,
        username: agent.username
      }
    });
  } catch (error) {
    console.error("Agent login error:", error);
    return res.status(500).json({ message: "Server error during agent login" });
  }
});

/* =========================
   GET ALL PLAYERS
========================= */
app.get("/agent/players", (req, res) => {
  try {
    const users = readJsonFile(usersFilePath, []);

    const safeUsers = users.map((user) => ({
      id: user.id,
      username: user.username,
      locked: user.locked,
      createdByAgent: user.createdByAgent,
      createdAt: user.createdAt
    }));

    return res.status(200).json(safeUsers);
  } catch (error) {
    console.error("Get players error:", error);
    return res.status(500).json({ message: "Could not load players" });
  }
});


app.get("/user/:id", (req, res) => {
  try {
    const userId = Number(req.params.id);

    const users = readJsonFile(usersFilePath, []);
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      id: user.id,
      username: user.username,
      locked: user.locked
    });
  } catch (error) {
    return res.status(500).json({ message: "Error fetching user" });
  }
});

/* =========================
   AGENT CREATE PLAYER
========================= */
app.post("/agent/players/create", async (req, res) => {
  try {
    const { username, pin } = req.body;

    if (!username || !pin) {
      return res.status(400).json({ message: "Username and PIN are required" });
    }

    const users = readJsonFile(usersFilePath, []);

    const existingUser = users.find(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );

    if (existingUser) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const pinHash = await bcrypt.hash(pin, 10);

    const newUser = {
      id: Date.now(),
      username,
      pinHash,
      role: "player",
      locked: false,
      createdByAgent: true,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeJsonFile(usersFilePath, users);

    return res.status(201).json({
      message: "Player created successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        locked: newUser.locked
      }
    });
  } catch (error) {
    console.error("Create player error:", error);
    return res.status(500).json({ message: "Server error while creating player" });
  }
});

/* =========================
   LOCK / UNLOCK PLAYER
========================= */
app.post("/agent/players/toggle-lock", (req, res) => {
  try {
    const { userId } = req.body;

    const users = readJsonFile(usersFilePath, []);
    const userIndex = users.findIndex((user) => user.id === userId);

    if (userIndex === -1) {
      return res.status(404).json({ message: "Player not found" });
    }

    users[userIndex].locked = !users[userIndex].locked;
    writeJsonFile(usersFilePath, users);

    return res.status(200).json({
      message: `Player is now ${users[userIndex].locked ? "locked" : "unlocked"}`,
      user: {
        id: users[userIndex].id,
        username: users[userIndex].username,
        locked: users[userIndex].locked
      }
    });
  } catch (error) {
    console.error("Toggle lock error:", error);
    return res.status(500).json({ message: "Could not update player status" });
  }
});

/* =========================
   GET PAYMENT METHODS
========================= */
app.get("/payment-methods", (req, res) => {
  try {
    const paymentMethods = readJsonFile(paymentMethodsFilePath, {});
    return res.status(200).json(paymentMethods);
  } catch (error) {
    console.error("Payment methods error:", error);
    return res.status(500).json({ message: "Could not load payment methods" });
  }
});

/* =========================
   UPDATE PAYMENT METHODS
========================= */
app.post("/agent/payment-methods/update", (req, res) => {
  try {
    const { type, method, tag, qr } = req.body;

    if (!type || !method) {
      return res.status(400).json({ message: "Type and method are required" });
    }

    const paymentMethods = readJsonFile(paymentMethodsFilePath, {});

    if (!paymentMethods[type] || !paymentMethods[type][method]) {
      return res.status(404).json({ message: "Payment method not found" });
    }

    if (typeof tag === "string") {
      paymentMethods[type][method].tag = tag;
    }

    if (typeof qr === "string") {
      paymentMethods[type][method].qr = qr;
    }

    writeJsonFile(paymentMethodsFilePath, paymentMethods);

    return res.status(200).json({
      message: "Payment method updated successfully",
      paymentMethods
    });
  } catch (error) {
    console.error("Update payment methods error:", error);
    return res.status(500).json({ message: "Could not update payment methods" });
  }
});
/* =========================
   GET CHAT FOR ONE PLAYER
========================= */
app.get("/chat/:playerId", (req, res) => {
  try {
    const playerId = Number(req.params.playerId);
    const chats = readJsonFile(chatsFilePath, []);

    const playerMessages = chats.filter(
      (msg) => Number(msg.playerId) === playerId
    );

    return res.status(200).json(playerMessages);
  } catch (error) {
    console.error("Get chat error:", error);
    return res.status(500).json({ message: "Could not load chat messages" });
  }
});

/* =========================
   SEND CHAT MESSAGE
========================= */
app.post("/chat/send", (req, res) => {
  try {
    const { playerId, sender, message } = req.body;

    if (!playerId || !sender || !message) {
      return res.status(400).json({ message: "playerId, sender, and message are required" });
    }

    const chats = readJsonFile(chatsFilePath, []);

    const newMessage = {
      id: Date.now(),
      playerId: Number(playerId),
      sender,
      message,
      createdAt: new Date().toISOString()
    };

    chats.push(newMessage);
    writeJsonFile(chatsFilePath, chats);

    return res.status(201).json({
      message: "Message sent successfully",
      chat: newMessage
    });
  } catch (error) {
    console.error("Send chat error:", error);
    return res.status(500).json({ message: "Could not send message" });
  }
});

/* =========================
   AGENT CHAT PLAYER LIST
========================= */
app.get("/agent/chat/players", (req, res) => {
  try {
    const users = readJsonFile(usersFilePath, []);
    const chats = readJsonFile(chatsFilePath, []);

    const playersWithChatInfo = users.map((user) => {
      const playerMessages = chats.filter(
        (msg) => Number(msg.playerId) === Number(user.id)
      );

      const lastMessage = playerMessages.length
        ? playerMessages[playerMessages.length - 1]
        : null;

      return {
        id: user.id,
        username: user.username,
        locked: user.locked,
        lastMessage: lastMessage ? lastMessage.message : "",
        lastMessageTime: lastMessage ? lastMessage.createdAt : null
      };
    });

    return res.status(200).json(playersWithChatInfo);
  } catch (error) {
    console.error("Agent chat players error:", error);
    return res.status(500).json({ message: "Could not load agent chat players" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});