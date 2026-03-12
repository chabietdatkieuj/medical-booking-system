import React, { useState } from "react";
import "./ChatBot.css";
import { postMethodPayload } from "../../../services/request";

function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = [
  "Có các cơ sở khám bệnh nào?",
  "Hôm nay phòng khám có những bác sĩ nào?",
  "Bác sĩ còn lịch trống hôm nay không?",
  "Tôi muốn đặt lịch khám ngày mai lúc 9 giờ sáng.",
  "Còn khung giờ nào buổi chiều ngày kia không?",
  "Phòng khám có khám ngoài giờ không?",
  "Gợi ý bác sĩ phù hợp với triệu chứng của tôi.",
  "Phòng khám có khám bảo hiểm y tế không?",
];

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setShowSuggestions(false);
  };

  const sendMessage = async (message = input.trim()) => {
    if (!message) return;
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setInput("");
    setShowSuggestions(false);

    const res = await postMethodPayload("/api/chat", { message });
    const data = await res.json();

    setMessages((prev) => [...prev, { role: "bot", text: data.reply }]);
  };

  const handleSuggestionClick = (suggestion) => {
    sendMessage(suggestion);
  };

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className="chatbox">
          <div className="chat-header">🤖 Hỗ trợ y tế</div>

          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`message ${m.role}`}>
                <b>{m.role === "user" ? "Bạn" : "Bot"}:</b> {m.text}
              </div>
            ))}
          </div>

          {/* Gợi ý câu hỏi */}
          <div className="chat-suggestions">
            <button onClick={() => setShowSuggestions(!showSuggestions)}>
              💡 Gợi ý câu hỏi
            </button>
            {showSuggestions && (
              <div className="suggestion-list">
                {suggestions.map((s, idx) => (
                  <div key={idx} className="suggestion-item" onClick={() => handleSuggestionClick(s)}>
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="chat-input">
            <input
              type="text"
              value={input}
              placeholder="Nhập tin nhắn..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={() => sendMessage()}>Gửi</button>
          </div>
        </div>
      )}

      <button className="chat-toggle" onClick={toggleChat}>
        {isOpen ? "✖" : "💬 Hỗ trợ AI"}
      </button>
    </div>
  );
}

export default ChatBot;
