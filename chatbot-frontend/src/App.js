// App.js
// Replace your existing chatbot-frontend/src/App.js with this file

import React, { useState, useEffect, useRef } from "react";
import "./App.css";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

// Reads the backend URL from an environment variable when deployed.
// Falls back to localhost for local development.
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const SUGGESTED_QUESTIONS = [
  "What is the difference between TCP and UDP?",
  "How do I fix a merge conflict in Git?",
  "Explain object-oriented programming simply",
  "What is an API and how does it work?",
];

function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I am your IT Student Assistant. I can help you with programming, course content, assignments, and any IT-related questions. What would you like to know?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => "session_" + Date.now());
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load previous chat history from Firestore when the app starts
  useEffect(() => {
    const loadChatHistory = async () => {
      try {
        const q = query(
          collection(db, "chatSessions", sessionId, "messages"),
          orderBy("timestamp", "asc")
        );
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const history = querySnapshot.docs.map((doc) => doc.data());
          setMessages((prev) => [...prev, ...history]);
        }
      } catch (error) {
        console.log("No previous history or error loading:", error);
      }
    };
    loadChatHistory();
  }, [sessionId]);

  // Save a single message to Firestore
  const saveMessageToFirestore = async (role, content) => {
    try {
      await addDoc(
        collection(db, "chatSessions", sessionId, "messages"),
        {
          role,
          content,
          timestamp: serverTimestamp(),
          sessionId,
        }
      );
    } catch (error) {
      console.error("Error saving message to Firestore:", error);
    }
  };

  const sendMessage = async (messageText) => {
    const userMessage = messageText || input;
    if (!userMessage.trim()) return;

    const newUserMessage = { role: "user", content: userMessage };
    const updatedMessages = [...messages, newUserMessage];

    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    // Save user message to Firestore
    await saveMessageToFirestore("user", userMessage);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          sessionId: sessionId,
        }),
      });

      const data = await response.json();

      if (data.reply) {
        const assistantMessage = { role: "assistant", content: data.reply };
        setMessages((prev) => [...prev, assistantMessage]);

        // Save assistant response to Firestore
        await saveMessageToFirestore("assistant", data.reply);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Sorry, I could not get a response. Please try again.",
          },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I could not get a response. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="app-container">
      <div className="chat-container">
        {/* Header */}
        <div className="chat-header">
          <div className="header-avatar">
            <span>🤖</span>
          </div>
          <div className="header-info">
            <h2>IT Student Assistant</h2>
            <span className="status-dot">● Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="messages-container">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message ${
                message.role === "user" ? "user-message" : "assistant-message"
              }`}
            >
              <div className="message-content">{message.content}</div>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="message assistant-message">
              <div className="message-content typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length <= 1 && (
          <div className="suggested-questions">
            {SUGGESTED_QUESTIONS.map((q, i) => (
              <button
                key={i}
                className="suggested-btn"
                onClick={() => sendMessage(q)}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="input-container">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything about your IT course..."
            className="message-input"
            disabled={isLoading}
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            className="send-btn"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;