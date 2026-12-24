import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { base_url } from "../Utils/constants";

// Reuse the app's single Socket.IO client rather than creating one per render.
import socket from "../Utils/socket";

// Conversation page for one accepted connection. REST loads the connection
// and history; Socket.IO delivers new messages while the page is active.
const Chat = () => {
  const { userId } = useParams();

  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [chatClearedLocally, setChatClearedLocally] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);

  const messagesEndRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Resolve the route's user ID against the signed-in user's accepted contacts.
  const fetchConnection = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(base_url + "user/connections", {
        withCredentials: true,
      });

      const connection = res.data.data.find((user) => user._id === userId);

      if (!connection) {
        setError("Connection not found");
        return;
      }

      setSelectedUser(connection);
    } catch (err) {
      console.log(err);
      setError("Failed to fetch connection");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Resolve the recipient before requesting their conversation history.
  useEffect(() => {
    const loadConnection = async () => {
      await fetchConnection();
    };

    loadConnection();
  }, [fetchConnection]);

  // Convert API message fields into the sender/attachment shape used by JSX.
  useEffect(() => {
    if (!selectedUser) return;

    const fetchChatHistory = async () => {
      try {
        const res = await axios.get(base_url + `chat/${selectedUser._id}`, {
          withCredentials: true,
        });

        const formattedMessages = res.data.data.map((msg) => ({
          id: msg._id,
          text: msg.text,
          sender: msg.senderId === selectedUser._id ? "other" : "me",
          createdAt: msg.createdAt,
          attachment: msg.attachment
            ? {
                preview: msg.attachment.url,
                url: msg.attachment.url,
                name: msg.attachment.fileName,
                type: msg.attachment.fileType,
              }
            : null,
        }));

        setMessages(formattedMessages);
        setChatClearedLocally(false);
      } catch (err) {
        console.error("Failed to fetch chat history:", err);
      }
    };

    fetchChatHistory();
  }, [selectedUser]);

  // Listen only for messages from the currently open recipient.
  useEffect(() => {
    const handleReceiveMessage = (data) => {
      // Only display messages from the currently selected connection
      if (data.senderId.toString() !== selectedUser?._id) return;

      const newMessage = {
        id: crypto.randomUUID(),
        text: data.text,
        sender: "other",
        createdAt: data.createdAt || new Date(),
        attachment: data.attachment
          ? {
              preview: data.attachment.url,
              url: data.attachment.url,
              name: data.attachment.originalName || data.attachment.fileName,
              type: data.attachment.fileType,
            }
          : null,
      };

      setMessages((prevMessages) => [...prevMessages, newMessage]);
      setChatClearedLocally(false);
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [selectedUser]);

  useEffect(() => {
    if (!selectedUser) return;

    // Surface connection lifecycle information for debugging.
    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    // Listen for Socket.IO connection errors
    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    // Initiate the Socket.IO connection
    socket.connect();

    // Clean up listeners and connection when Chat component unmounts
    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.disconnect();
    };
  }, [selectedUser]);

  // Keep the newest message visible after history loads or a message arrives.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Release locally-created blob URLs when a preview is replaced or dismissed.
  useEffect(() => {
    if (!attachment?.preview) return;

    return () => URL.revokeObjectURL(attachment.preview);
  }, [attachment]);

  // Store the selected file and create a local preview for images.
  const handleAttachment = (file) => {
    if (!file) return;

    setAttachment({
      file,
      preview: URL.createObjectURL(file),
    });
  };

  // Upload an optional attachment first, then emit the message to the server.
  // Append an optimistic copy so the sender sees it immediately.
  const handleSendMessage = async () => {
    if (!message.trim() && !attachment) return;
    if (!selectedUser) return;

    try {
      let uploadedFile = null;

      if (attachment) {
        const formData = new FormData();
        formData.append("file", attachment.file);

        const res = await axios.post(base_url + "upload", formData, {
          withCredentials: true,
        });

        uploadedFile = res.data.file;
      }

      const messageData = {
        receiverId: selectedUser._id,
        text: message.trim(),
        attachment: uploadedFile,
      };

      socket.emit("sendMessage", messageData);

      const newMessage = {
        id: crypto.randomUUID(),
        text: message.trim(),
        sender: "me",
        createdAt: new Date(),
        attachment: uploadedFile
          ? {
              preview: uploadedFile.url,
              name: uploadedFile.originalName,
              type: uploadedFile.fileType,
              url: uploadedFile.url,
            }
          : null,
      };

      setMessages((prevMessages) => [...prevMessages, newMessage]);
      setChatClearedLocally(false);

      setMessage("");
      setAttachment(null);
    } catch (err) {
      console.error("Message sending failed:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <h2 className="text-xl font-bold">{error}</h2>
      </div>
    );
  }

  return (
    <div className="page-shell px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto flex h-[82vh] min-h-[500px] max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_24px_70px_rgba(31,38,62,0.12)]">
        {/* Recipient identity, back navigation, and chat-level actions. */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to="/connections"
              aria-label="Back to connections"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <div className="avatar">
              <div className="w-12 sm:w-14 rounded-full ring-4 ring-indigo-50">
                <img
                  src={
                    selectedUser.photoUrl || "https://via.placeholder.com/150"
                  }
                  alt={selectedUser.firstName}
                />
              </div>
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-black text-slate-900 sm:text-lg">
                {selectedUser.firstName} {selectedUser.lastName}
              </h2>
              <p className="mt-1 truncate text-xs text-slate-500 sm:text-sm">
                Connected on DevTinder
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Your connection
            </div>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Delete chat"
              title="Delete chat"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hidden text-sm font-bold sm:inline">Delete chat</span>
            </button>
          </div>
        </div>

        {/* Message history and the welcome state for a new conversation. */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-7 py-6 bg-[#f7f8fc]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-5">
              {/* Until a delete API exists this is a local-only UI operation. */}
              {chatClearedLocally && (
                <p className="mb-5 max-w-lg rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Chat cleared from this screen. It will return after refresh until server-side deletion is connected.
                </p>
              )}
              <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center mb-5">
                <span className="text-5xl">💬</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                Say hello to {selectedUser.firstName}
              </h3>

              <p className="text-slate-500 max-w-sm">
                You've connected! Start a conversation and get to know each
                other.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {["Hey 👋", "How are you?", "Nice to connect!"].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setMessage(suggestion)}
                      className="px-4 py-2 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-indigo-600 hover:border-indigo-600 hover:text-white transition-all text-sm"
                    >
                      {suggestion}
                    </button>
                  ),
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${
                    msg.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.sender === "other" && (
                    <div className="avatar mb-5 hidden shrink-0 sm:block">
                      <div className="w-8 rounded-full ring-1 ring-slate-200">
                        <img
                          src={selectedUser.photoUrl || "https://via.placeholder.com/150"}
                          alt=""
                        />
                      </div>
                    </div>
                  )}
                  <div className="max-w-[85%] sm:max-w-[70%]">
                    <div
                      className={`px-4 sm:px-5 py-3 shadow-sm break-words ${
                        msg.sender === "me"
                          ? "rounded-2xl rounded-br-md bg-indigo-600 text-white shadow-indigo-100"
                          : "rounded-2xl rounded-bl-md border border-slate-200 bg-white text-slate-900"
                      }`}
                    >
                      {msg.attachment?.type?.startsWith("image/") && (
                        <img
                          src={msg.attachment.preview}
                          alt={msg.attachment.name}
                          className="rounded-xl max-h-72 w-auto object-contain mb-2"
                        />
                      )}

                      {msg.attachment &&
                        !msg.attachment.type?.startsWith("image/") && (
                          <a
                            href={msg.attachment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-3 mb-2 p-3 rounded-xl cursor-pointer transition-all ${
                              msg.sender === "me"
                                ? "bg-white/15 hover:bg-white/25 text-white"
                                : "bg-slate-100 hover:bg-slate-200 text-slate-900"
                            }`}
                          >
                            <span className="text-2xl">📎</span>
                            <div className="min-w-0">
                              <p className="font-medium text-sm break-all">
                                {msg.attachment.name}
                              </p>
                              <p className="text-xs opacity-70">
                                Click to open file
                              </p>
                            </div>
                          </a>
                        )}

                      {msg.text && (
                        <p className={`text-sm sm:text-base whitespace-pre-wrap ${
                          msg.sender === "me" ? "text-white" : "text-slate-900"
                        }`}>
                          {msg.text}
                        </p>
                      )}
                    </div>

                    <div
                      className={`mt-1 flex items-center gap-2 px-1 text-[11px] text-slate-400 ${
                        msg.sender === "me" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <time>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                      {/* This action removes only the message currently being rendered. */}
                      <button
                        type="button"
                        onClick={() => setMessageToDelete(msg.id)}
                        aria-label="Delete this message"
                        title="Delete this message"
                        className="grid h-7 w-7 place-items-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-rose-300"
                      >
                        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                          <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Preview selected files and compose the next outgoing message. */}
        <div className="border-t border-slate-200 bg-white p-3 sm:p-5">
          {attachment && (
            <div className="mb-3 p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3 text-slate-900">
              {attachment.file.type.startsWith("image/") ? (
                <img
                  src={attachment.preview}
                  alt="Attachment preview"
                  className="w-16 h-16 rounded-lg object-cover"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center text-3xl">
                  📎
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm break-all">
                  {attachment.file.name}
                </p>
                <p className="text-xs text-slate-500">
                  {(attachment.file.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <button
                onClick={() => setAttachment(null)}
                className="btn btn-circle btn-sm btn-ghost"
                aria-label="Remove attachment"
              >
                ✕
              </button>
            </div>
          )}

          {/* Hidden pickers are opened by the visible image/file controls. */}
          <div className="flex items-end gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-2 transition-all focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100 sm:gap-2">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleAttachment(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                handleAttachment(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            {/* Select image */}
            <button
              onClick={() => imageInputRef.current?.click()}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg text-slate-500 hover:bg-white hover:text-indigo-600"
              title="Send image"
              aria-label="Send image"
            >
              🖼️
            </button>

            {/* Select file */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg text-slate-500 hover:bg-white hover:text-indigo-600"
              title="Attach file"
              aria-label="Attach file"
            >
              📎
            </button>

            {/* Message input */}
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={`Message ${selectedUser.firstName}...`}
              rows={1}
              aria-label={`Message ${selectedUser.firstName}`}
              className="max-h-32 min-h-10 flex-1 resize-none overflow-y-auto bg-transparent px-2 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-base"
            />

            {/* Send message button */}
            <button
              onClick={handleSendMessage}
              disabled={!message.trim() && !attachment}
              title="Send message"
              aria-label="Send message"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M5 12h13M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <p className="mt-2 text-center text-[11px] text-slate-400">
            Enter to send · Shift + Enter for a new line
          </p>
        </div>
      </div>
      {/* Chat-level clear dialog; it only clears this page's local message list. */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowDeleteConfirm(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-chat-title"
            className="w-full max-w-md rounded-3xl border border-white/70 bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 id="delete-chat-title" className="text-xl font-black text-slate-900">
              Delete this chat?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              This currently clears messages from this screen only. They are not
              deleted from the server and may return after you refresh.
            </p>
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="h-11 rounded-xl border border-slate-200 px-4 font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setChatClearedLocally(true);
                  setMessage("");
                  setAttachment(null);
                  setShowDeleteConfirm(false);
                }}
                className="h-11 rounded-xl bg-rose-600 px-4 font-bold text-white shadow-lg shadow-rose-100 hover:bg-rose-700"
              >
                Clear chat
              </button>
            </div>
          </section>
        </div>
      )}
      {/* Separate confirmation prevents a per-message delete from clearing history. */}
      {messageToDelete && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMessageToDelete(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-message-title"
            className="w-full max-w-md rounded-3xl border border-white/70 bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 id="delete-message-title" className="text-xl font-black text-slate-900">
              Delete this message?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              This removes only this message from the current screen. It is not
              deleted from the server and may return after refresh.
            </p>
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setMessageToDelete(null)}
                className="h-11 rounded-xl border border-slate-200 px-4 font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setMessages((currentMessages) =>
                    currentMessages.filter((msg) => msg.id !== messageToDelete),
                  );
                  setMessageToDelete(null);
                }}
                className="h-11 rounded-xl bg-rose-600 px-4 font-bold text-white shadow-lg shadow-rose-100 hover:bg-rose-700"
              >
                Delete message
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Chat;
