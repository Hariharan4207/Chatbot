const messagesEl = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");
const newChatBtn = document.getElementById("newChatBtn");
const statusText = document.getElementById("statusText");

const STORAGE_KEY = "my_ai_chatbot_messages_v1";

let messages = loadMessages();

function loadMessages() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved);
    } catch (error) {
        console.warn("Could not load chat history", error);
    }

    return [
        {
            role: "assistant",
            content: "Hello! I am your AI assistant. Ask me anything."
        }
    ];
}

function saveMessages() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

function renderMessages() {
    messagesEl.innerHTML = "";

    messages.forEach((msg) => {
        const row = document.createElement("div");
        row.className = `message-row ${msg.role}`;

        const bubble = document.createElement("div");
        bubble.className = `message ${msg.role}`;
        bubble.textContent = msg.content;

        row.appendChild(bubble);
        messagesEl.appendChild(row);
    });

    messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addMessage(role, content) {
    messages.push({ role, content });
    saveMessages();
    renderMessages();
}

function setLoading(isLoading) {
    sendBtn.disabled = isLoading;
    input.disabled = isLoading;
    statusText.textContent = isLoading ? "Thinking..." : "Ready";
}

function addTypingBubble() {
    const row = document.createElement("div");
    row.className = "message-row assistant";
    row.id = "typingRow";

    const bubble = document.createElement("div");
    bubble.className = "message assistant typing";
    bubble.textContent = "AI is typing...";

    row.appendChild(bubble);
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
}

function removeTypingBubble() {
    const row = document.getElementById("typingRow");
    if (row) row.remove();
}

function resetChat() {
    messages = [
        {
            role: "assistant",
            content: "New chat started. How can I help?"
        }
    ];
    saveMessages();
    renderMessages();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = input.value.trim();
    if (!text) return;

    input.value = "";
    input.style.height = "auto";

    addMessage("user", text);
    setLoading(true);
    addTypingBubble();

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ messages })
        });

        const data = await response.json();

        removeTypingBubble();

        if (!response.ok) {
            addMessage("assistant", data.error || "Something went wrong.");
            return;
        }

        addMessage("assistant", data.reply || "No response received.");
    } catch (error) {
        removeTypingBubble();
        addMessage("assistant", `Network error: ${error.message}`);
    } finally {
        setLoading(false);
        input.focus();
    }
});

input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
});

input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
    }
});

clearBtn.addEventListener("click", resetChat);
newChatBtn.addEventListener("click", resetChat);

renderMessages();
input.focus();
