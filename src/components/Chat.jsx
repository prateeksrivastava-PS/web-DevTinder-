import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { base_url } from "../Utils/constants";

// Import the reusable Socket.IO connection
import socket from "../Utils/socket";

// Real-time chat page for one selected connection.
const Chat = () => {
  const { userId } = useParams();

  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);

  const messagesEndRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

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

  // Fetch the selected connection when the Chat page loads
  useEffect(() => {
    const loadConnection = async () => {
      await fetchConnection();
    };

    loadConnection();
  }, [fetchConnection]);

  // Finding Chat history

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
      } catch (err) {
        console.error("Failed to fetch chat history:", err);
      }
    };

    fetchChatHistory();
  }, [selectedUser]);

  // Connect to Socket.IO after the selected connection is loaded

  // Listen for incoming real-time messages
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
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [selectedUser]);

  useEffect(() => {
    if (!selectedUser) return;

    // Listen for successful Socket.IO connection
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

  // Scroll to the latest message whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Clean up attachment preview URL when attachment changes or component unmounts
  useEffect(() => {
    if (!attachment?.preview) return;

    return () => URL.revokeObjectURL(attachment.preview);
  }, [attachment]);

  // Handle image or file selection
  const handleAttachment = (file) => {
    if (!file) return;

    setAttachment({
      file,
      preview: URL.createObjectURL(file),
    });
  };

  // Handle sending a message locally for now
  // Handle sending a message through Socket.IO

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
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
      <div className="h-[82vh] min-h-[500px] flex flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-2xl">
        {/* Chat header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-base-300">
          <div className="flex items-center gap-4 min-w-0">
            <div className="avatar">
              <div className="w-12 sm:w-14 rounded-full ring-2 ring-primary ring-offset-2 ring-offset-base-100">
                <img
                  src={
                    selectedUser.photoUrl || "https://via.placeholder.com/150"
                  }
                  alt={selectedUser.firstName}
                />
              </div>
            </div>

            <div className="min-w-0">
              <h2 className="font-bold text-lg sm:text-xl truncate">
                {selectedUser.firstName} {selectedUser.lastName}
              </h2>

              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 rounded-full bg-success"></span>
                <p className="text-xs sm:text-sm text-base-content/60">
                  Your connection
                </p>
              </div>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-primary">
            <span className="text-xl">♡</span>
            <span className="text-sm font-medium">DevTinder</span>
          </div>
        </div>

        {/* Chat message area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-7 py-6 bg-base-200/30">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-5">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-5">
                <span className="text-5xl">💬</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                Say hello to {selectedUser.firstName}
              </h3>

              <p className="text-base-content/60 max-w-sm">
                You've connected! Start a conversation and get to know each
                other.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {["Hey 👋", "How are you?", "Nice to connect!"].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setMessage(suggestion)}
                      className="px-4 py-2 rounded-full border border-base-300 bg-base-100 hover:bg-primary hover:text-primary-content transition-all text-sm"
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
                  className={`flex ${
                    msg.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div className="max-w-[85%] sm:max-w-[70%]">
                    <div
                      className={`px-4 sm:px-5 py-3 shadow-sm break-words ${
                        msg.sender === "me"
                          ? "bg-gradient-to-r from-primary to-primary/80 text-primary-content rounded-2xl rounded-br-md"
                          : "bg-base-100 border border-base-300 rounded-2xl rounded-bl-md"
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
                            className="flex items-center gap-3 mb-2 p-3 rounded-xl bg-black/5 hover:bg-black/10 cursor-pointer transition-all"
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
                        <p className="text-sm sm:text-base whitespace-pre-wrap">
                          {msg.text}
                        </p>
                      )}
                    </div>

                    <div
                      className={`text-xs text-base-content/40 mt-1 ${
                        msg.sender === "me" ? "text-right" : "text-left"
                      }`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              ))}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Attachment preview area */}
        <div className="p-3 sm:p-5 border-t border-base-300 bg-base-100">
          {attachment && (
            <div className="mb-3 p-3 rounded-xl border border-base-300 bg-base-200/50 flex items-center gap-3">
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
                <p className="text-xs text-base-content/60">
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

          {/* Hidden image and file inputs */}
          <div className="flex items-center gap-2 sm:gap-3 bg-base-200/60 rounded-2xl border border-base-300 p-2 focus-within:border-primary transition-all">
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
              className="btn btn-circle btn-ghost text-xl"
              title="Send image"
              aria-label="Send image"
            >
              🖼️
            </button>

            {/* Select file */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-circle btn-ghost text-xl"
              title="Attach file"
              aria-label="Attach file"
            >
              📎
            </button>

            {/* Message input */}
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={`Message ${selectedUser.firstName}...`}
              className="flex-1 bg-transparent outline-none border-none px-2 py-2 text-sm sm:text-base min-w-0"
            />

            {/* Send message button */}
            <button
              onClick={handleSendMessage}
              disabled={!message.trim() && !attachment}
              className="btn btn-primary rounded-xl px-4 sm:px-5 min-h-11 h-11 shadow-md disabled:opacity-40"
            >
              <span className="hidden sm:inline">Send</span>
              <span>➤</span>
            </button>
          </div>

          <p className="text-center text-xs text-base-content/40 mt-3">
            Share a message, image or file
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chat;
