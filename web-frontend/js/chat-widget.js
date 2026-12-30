(function () {
  const WEBHOOK_URL =
    "https://scales-requests-alignment-knock.trycloudflare.com/webhook/1a930ef7-36bc-4c16-881b-167ad23ffe1d/chat";
  const MAX_LENGTH = 1000;
  const SESSION_KEY = "lj_n8n_chat_session_id";
  const HISTORY_KEY = "lj_n8n_chat_history";

  const INITIAL_MESSAGES = [
    {
      id: "welcome-1",
      role: "assistant",
      text: "Halo Kak! Selamat datang di Laras Jiwa Wedding Organizer.",
    },
    {
      id: "welcome-2",
      role: "assistant",
      text: "Ada yang bisa dibantu soal paket wedding, lamaran, atau cek ketersediaan tanggal?",
    },
  ];

  function getSessionId() {
    try {
      let id = sessionStorage.getItem(SESSION_KEY);
      if (!id) {
        id =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : "lj-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem(SESSION_KEY, id);
      }
      return id;
    } catch (_err) {
      return "lj-" + Date.now().toString(36);
    }
  }

  function loadMessages() {
    try {
      const raw = sessionStorage.getItem(HISTORY_KEY);
      if (!raw) return INITIAL_MESSAGES.slice();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MESSAGES.slice();
    } catch (_err) {
      return INITIAL_MESSAGES.slice();
    }
  }

  function saveMessages(messages) {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-40)));
    } catch (_err) {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatAssistantHtml(rawText) {
    const normalized = String(rawText || "").replace(/\r\n/g, "\n");
    let safe = escapeHtml(normalized);

    safe = safe
      .replace(/^[ \t]*#{1,6}[ \t]+(.+)$/gm, "<strong>$1</strong>")
      .replace(/^([ \t]*)[*-][ \t]+/gm, "$1• ")
      .replace(/\*\*([^\n]+?)\*\*/g, "<strong>$1</strong>")
      .replace(/__([^\n]+?)__/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s.,!?:;)]|$)/g, "$1<em>$2</em>")
      .replace(/`([^`\n]+?)`/g, "$1")
      .replace(/\*\*/g, "");

    return safe;
  }

  function extractReply(payload) {
    if (!payload) return "";
    if (typeof payload === "string") return payload;
    if (Array.isArray(payload)) {
      return extractReply(payload[0]);
    }
    return (
      payload.output ||
      payload.text ||
      payload.message ||
      payload.response ||
      (payload.data && extractReply(payload.data)) ||
      ""
    );
  }

  function createWidgetMarkup() {
    const root = document.createElement("div");
    root.className = "cc-widget";
    root.id = "ljChatWidget";
    root.innerHTML = `
      <div class="cc-panel" id="ljChatPanel" role="dialog" aria-label="Asisten AI Laras Jiwa" aria-hidden="true">
        <div class="cc-header">
          <div class="cc-header-brand">
            <span class="cc-avatar" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9.5" cy="12" r="5.2"></circle>
                <circle cx="14.5" cy="12" r="5.2"></circle>
              </svg>
            </span>
            <div class="cc-header-titles">
              <span class="cc-title">Laras Jiwa Assistant</span>
              <span class="cc-subtitle">Tanya paket &amp; cek tanggal kosong</span>
            </div>
          </div>

          <div class="cc-header-right">
            <span class="cc-status" id="ljChatStatus">
              <span class="cc-status-dot" aria-hidden="true"></span>
              <span class="cc-status-text">Online</span>
            </span>
            <button type="button" class="cc-close" id="ljChatClose" aria-label="Tutup asisten chat">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        <div class="cc-thread" id="ljChatThread" role="log" aria-live="polite" aria-label="Percakapan dengan asisten AI"></div>

        <div class="cc-composer-box">
          <label for="ljChatInput" class="sr-only">Tulis pesan</label>
          <textarea
            id="ljChatInput"
            class="cc-textarea"
            rows="1"
            maxlength="${MAX_LENGTH}"
            placeholder="Tanya paket atau cek tanggal..."
          ></textarea>
          <div class="cc-toolbar">
            <span class="cc-counter" id="ljChatCounter">0/${MAX_LENGTH}</span>
            <button
              type="button"
              class="cc-send-btn"
              id="ljChatSend"
              disabled
              aria-label="Kirim pesan"
            >
              <span class="cc-spinner" aria-hidden="true"></span>
              <span class="cc-send-icon" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="19" x2="12" y2="5"></line>
                  <polyline points="5 12 12 5 19 12"></polyline>
                </svg>
              </span>
              <span class="cc-stop-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="4" y="4" width="16" height="16" rx="2"></rect>
                </svg>
              </span>
            </button>
          </div>
        </div>

        <p class="cc-hint">
          <kbd>Enter</kbd> kirim &middot; <kbd>Shift + Enter</kbd> baris baru
        </p>
      </div>

      <button
        type="button"
        class="cc-launcher"
        id="ljChatLauncher"
        aria-expanded="false"
        aria-controls="ljChatPanel"
        aria-label="Buka asisten chat AI"
      >
        <span class="cc-launcher-chat" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </span>
        <span class="cc-launcher-close" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </span>
      </button>
    `;
    document.body.appendChild(root);
    return root;
  }

  function initChatWidget() {
    if (document.getElementById("ljChatWidget")) return;

    const root = createWidgetMarkup();
    const panel = document.getElementById("ljChatPanel");
    const launcher = document.getElementById("ljChatLauncher");
    const closeBtn = document.getElementById("ljChatClose");
    const thread = document.getElementById("ljChatThread");
    const input = document.getElementById("ljChatInput");
    const sendBtn = document.getElementById("ljChatSend");
    const counter = document.getElementById("ljChatCounter");
    const statusEl = document.getElementById("ljChatStatus");
    const statusText = statusEl ? statusEl.querySelector(".cc-status-text") : null;

    const sessionId = getSessionId();
    let messages = loadMessages();
    let isOpen = false;
    let isSending = false;
    let abortController = null;
    let msgCounter = 0;

    function nextId(prefix) {
      msgCounter += 1;
      return prefix + "-" + Date.now().toString(36) + "-" + msgCounter;
    }

    function autoGrow() {
      input.style.height = "0px";
      input.style.height = Math.min(input.scrollHeight, 120) + "px";
    }

    function updateComposerState() {
      const len = input.value.length;
      counter.textContent = len + "/" + MAX_LENGTH;
      counter.classList.toggle("is-near-limit", len > MAX_LENGTH * 0.9);

      const canSend = input.value.trim().length > 0 && !isSending;
      sendBtn.disabled = !isSending && !canSend;
      sendBtn.classList.toggle("is-sending", isSending);
      sendBtn.classList.toggle("is-ready", canSend);
      sendBtn.setAttribute("aria-label", isSending ? "Hentikan respon" : "Kirim pesan");

      if (statusEl && statusText) {
        statusEl.classList.toggle("is-thinking", isSending);
        statusText.textContent = isSending ? "Thinking" : "Online";
      }
    }

    function scrollToBottom() {
      thread.scrollTo({ top: thread.scrollHeight, behavior: "smooth" });
    }

    function renderMessages() {
      thread.innerHTML = "";
      messages.forEach(function (m) {
        const row = document.createElement("div");
        row.className = "cc-msg " + (m.role === "user" ? "cc-msg-user" : "cc-msg-assistant");

        const bubble = document.createElement("p");
        bubble.className = "cc-bubble" + (m.stopped ? " is-stopped" : "");
        if (m.role === "assistant" && !m.stopped) {
          bubble.innerHTML = formatAssistantHtml(m.text);
        } else {
          bubble.textContent = m.text;
        }

        row.appendChild(bubble);
        thread.appendChild(row);
      });

      if (isSending) {
        const typingRow = document.createElement("div");
        typingRow.className = "cc-msg cc-msg-assistant";
        typingRow.innerHTML = `
          <span class="cc-typing" aria-label="Asisten sedang mengetik">
            <span></span><span></span><span></span>
          </span>
        `;
        thread.appendChild(typingRow);
      }

      scrollToBottom();
    }

    function setPrefillPrompt(text) {
      if (typeof text !== "string") return;
      input.value = text.slice(0, MAX_LENGTH);
      autoGrow();
      updateComposerState();
    }

    function openPanel(prefillText) {
      if (typeof prefillText === "string") {
        setPrefillPrompt(prefillText);
      }
      isOpen = true;
      root.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false");
      launcher.setAttribute("aria-expanded", "true");
      scrollToBottom();
      window.setTimeout(function () {
        autoGrow();
        input.focus();
        const len = input.value.length;
        input.setSelectionRange(len, len);
      }, 80);
    }

    function closePanel() {
      isOpen = false;
      root.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      launcher.setAttribute("aria-expanded", "false");
    }

    function togglePanel() {
      if (isOpen) closePanel();
      else openPanel();
    }

    function stopRequest() {
      if (!isSending) return;
      if (abortController) {
        abortController.abort();
        abortController = null;
      }
      isSending = false;
      messages.push({
        id: nextId("a"),
        role: "assistant",
        text: "Respon dihentikan.",
        stopped: true,
      });
      saveMessages(messages);
      renderMessages();
      updateComposerState();
      input.focus();
    }

    async function sendMessage() {
      if (isSending) {
        stopRequest();
        return;
      }
      const body = input.value.trim();
      if (!body) return;

      messages.push({
        id: nextId("u"),
        role: "user",
        text: body,
      });
      saveMessages(messages);

      input.value = "";
      autoGrow();
      isSending = true;
      renderMessages();
      updateComposerState();

      abortController = new AbortController();

      try {
        const response = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "sendMessage",
            sessionId: sessionId,
            chatInput: body,
          }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        const contentType = response.headers.get("content-type") || "";
        let replyText = "";
        if (contentType.includes("application/json")) {
          const data = await response.json();
          replyText = extractReply(data);
        } else {
          replyText = await response.text();
        }

        messages.push({
          id: nextId("a"),
          role: "assistant",
          text:
            (replyText && String(replyText).trim()) ||
            "Terima kasih Kak! Pesan sudah diterima. Jika membutuhkan respon cepat, silakan hubungi WhatsApp Admin di 0812-3456-7890.",
        });
      } catch (err) {
        if (err && err.name === "AbortError") {
          return;
        }
        messages.push({
          id: nextId("a"),
          role: "assistant",
          text:
            "Maaf Kak, asisten AI sedang tidak dapat terhubung ke server n8n lokal. Pastikan workflow n8n aktif, atau hubungi Admin via WhatsApp di 0812-3456-7890.",
        });
      } finally {
        abortController = null;
        isSending = false;
        saveMessages(messages);
        renderMessages();
        updateComposerState();
      }
    }

    launcher.addEventListener("click", togglePanel);
    closeBtn.addEventListener("click", closePanel);

    input.addEventListener("input", function () {
      autoGrow();
      updateComposerState();
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendMessage();
      }
    });

    sendBtn.addEventListener("click", sendMessage);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen) {
        closePanel();
        launcher.focus();
      }
    });

    document.querySelectorAll("[data-open-chat]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        openPanel();
      });
    });

    window.LarasJiwaChat = {
      open: openPanel,
      openWithPrompt: openPanel,
      close: closePanel,
    };

    renderMessages();
    updateComposerState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChatWidget);
  } else {
    initChatWidget();
  }
})();
