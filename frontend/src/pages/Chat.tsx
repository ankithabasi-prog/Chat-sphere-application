
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import "./Chat.css";

interface Participant {
  _id: string;
  name: string;
  email?: string;
  profilePicture?: string;
  isOnline?: boolean;
}

interface Message {
  _id: string;
  content: string;
  sender: Participant | string;
  receiver?: Participant | string;
  createdAt: string;
  isRead?: boolean;
}

interface Conversation {
  _id: string;
  participants: Participant[];
}

function getId(value: Participant | string | undefined): string {
  if (!value) return "";
  return typeof value === "string" ? value : value._id;
}

export default function Chat() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [conversationId, setConversationId] = useState("");
  const [person, setPerson] = useState<Participant | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!userId || !token) {
      navigate("/login");
      return;
    }

    let active = true;

    const loadChat = async () => {
      try {
        setLoading(true);
        setError("");

        const conversationResponse = await fetch(
          "http://localhost:5000/api/chat/conversation",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ receiverId: userId }),
          }
        );

        const conversationData = await conversationResponse.json();

        if (!conversationResponse.ok) {
          throw new Error(
            conversationData.message || "Unable to open conversation."
          );
        }

        const conversation: Conversation = conversationData.conversation;

        if (!active) return;

        setConversationId(conversation._id);

        const otherPerson = conversation.participants.find(
          (participant) => participant._id === userId
        );

        setPerson(
          otherPerson || {
            _id: userId,
            name: "Chat User",
          }
        );

        const messagesResponse = await fetch(
          `http://localhost:5000/api/chat/${conversation._id}/messages`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const messagesData = await messagesResponse.json();

        if (!messagesResponse.ok) {
          throw new Error(
            messagesData.message || "Unable to load messages."
          );
        }

        if (active) {
          setMessages(messagesData.messages || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadChat();

    return () => {
      active = false;
    };
  }, [userId, token, navigate]);

  useEffect(() => {
    if (!conversationId || !token) return;

    const socket = io("http://localhost:5000", {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_conversation", conversationId);
    });

    socket.on("receive_message", (newMessage: Message) => {
      setMessages((previous) => {
        const alreadyExists = previous.some(
          (message) => message._id === newMessage._id
        );

        return alreadyExists
          ? previous
          : [...previous, newMessage];
      });
    });

    return () => {
      socket.emit("leave_conversation", conversationId);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [conversationId, token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const messageContent = content.trim();

    if (!messageContent || !conversationId || sending) return;

    try {
      setSending(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/chat/${conversationId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: messageContent }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send message.");
      }

      const newMessage: Message = data.newMessage;

      setMessages((previous) => {
        const alreadyExists = previous.some(
          (message) => message._id === newMessage._id
        );

        return alreadyExists
          ? previous
          : [...previous, newMessage];
      });

      setContent("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Message could not be sent."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="chat-page">
      <header className="chat-header">
        <Link to="/" className="chat-brand">
          <span className="chat-brand-icon">C</span>
          ChatSphere
        </Link>

        <button
          type="button"
          className="chat-back-btn"
          onClick={() => navigate("/users")}
        >
          ← Find People
        </button>
      </header>

      <main className="chat-container">
      
<div className="chat-person-header">
  <button
    type="button"
    className="chat-mobile-back"
    onClick={() => navigate("/users")}
  >
    ←
  </button>

  <div className="chat-person-avatar">
    {person?.profilePicture ? (
      <img src={person.profilePicture} alt={person.name} />
    ) : (
      <span>
        {person?.name?.charAt(0).toUpperCase() || "U"}
      </span>
    )}
  </div>

  <div className="chat-person-details">
    <h2>{person?.name || "Loading..."}</h2>
  </div>
</div>


        <section className="chat-messages">
          {loading && (
            <div className="chat-placeholder">
              Loading conversation...
            </div>
          )}

          {!loading && error && (
            <div className="chat-error">{error}</div>
          )}

          {!loading && !error && messages.length === 0 && (
            <div className="chat-placeholder">
              <div className="chat-empty-icon">✉</div>
              <h3>Start a conversation</h3>
              <p>Send your first message to {person?.name}.</p>
            </div>
          )}

          {!loading &&
            messages.map((message) => {
const storedUser = JSON.parse(
  localStorage.getItem("user") || "{}"
);

const currentUserId = storedUser._id || storedUser.id;

const isMine = getId(message.sender) === currentUserId;
              return (
                <div
                  key={message._id}
                  className={`message-row ${
                    isMine ? "message-mine" : "message-theirs"
                  }`}
                >
                  <div className="message-bubble">
                    <p>{message.content}</p>
                    <span>
                      {new Date(message.createdAt).toLocaleTimeString(
                        [],
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </span>
                  </div>
                </div>
              );
            })}

          <div ref={bottomRef} />
        </section>

        <form className="chat-input-area" onSubmit={handleSendMessage}>
          <input
            type="text"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Type your message..."
            disabled={loading || !conversationId || sending}
          />

          <button
            type="submit"
            disabled={!content.trim() || sending || !conversationId}
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </main>
    </div>
  );
}
