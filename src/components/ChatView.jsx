import React, { useState, useEffect, useRef } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  Timestamp 
} from 'firebase/firestore';
import { db } from '../firebase';

export default function ChatView({
  currentUser,
  initialActiveChatId,
  showToast,
  isDark
}) {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const messagesEndRef = useRef(null);

  // 1. 내 활성 채팅방 목록 실시간 구독
  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUser),
      orderBy('lastMessageAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setChats(list);
      setLoadingChats(false);

      // 만약 외부 라우팅으로 넘어온 initialActiveChatId가 있다면 해당 채팅방을 활성화
      if (initialActiveChatId) {
        const target = list.find(c => c.id === initialActiveChatId);
        if (target) {
          setSelectedChat(target);
        }
      }
    }, (err) => {
      console.warn("Firestore chats listener offline fallback active:", err);
      setLoadingChats(false);
    });

    return () => unsubscribe();
  }, [currentUser, initialActiveChatId]);

  // 2. 선택된 채팅방의 메시지들 실시간 구독
  useEffect(() => {
    if (!selectedChat) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'chats', selectedChat.id, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setMessages(list);
    }, (err) => {
      console.error("Error subscribing to messages:", err);
    });

    return () => unsubscribe();
  }, [selectedChat]);

  // 3. 메시지 추가 시 스크롤 하단 이동
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 상대방 이름 구하기
  const getPartnerName = (chat) => {
    return chat.participants.find(p => p !== currentUser) || 'Unknown User';
  };

  // 아바타 색상 해싱 계산
  const getAvatarColor = (username) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#374151'];
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  // 메시지 전송 핸들러
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedChat) return;

    const messageText = inputText.trim();
    setInputText('');

    try {
      const msgRef = doc(collection(db, 'chats', selectedChat.id, 'messages'));
      const now = Timestamp.now();

      // 1. 하위 메시지 서브컬렉션에 데이터 추가
      await setDoc(msgRef, {
        sender: currentUser,
        text: messageText,
        createdAt: now
      });

      // 2. 상위 채팅방 메타 정보 업데이트
      await updateDoc(doc(db, 'chats', selectedChat.id), {
        lastMessage: messageText,
        lastMessageAt: now
      });
    } catch (err) {
      console.error("Error sending message:", err);
      showToast("Failed to send message.");
    }
  };

  // 시간 포맷팅
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // 대화방 마지막 메시지 시간 포맷팅
  const formatLastMsgTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="chat-view-container">
      {/* Left: Chat Rooms List */}
      <div className="chat-rooms-sidebar">
        <div className="sidebar-header">
          <h3>💬 Direct Messages</h3>
        </div>

        <div className="sidebar-body">
          {loadingChats ? (
            <div className="loading-spinner">Loading chats...</div>
          ) : chats.length === 0 ? (
            <div className="empty-chats">
              <p>No conversations started.</p>
              <span className="helper-text">Visit another creator's profile and click "Message" to start a chat!</span>
            </div>
          ) : (
            <div className="chat-rooms-list">
              {chats.map((chat) => {
                const partnerName = getPartnerName(chat);
                const isActive = selectedChat && selectedChat.id === chat.id;
                
                return (
                  <div
                    key={chat.id}
                    className={`chat-room-item ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedChat(chat)}
                  >
                    <div 
                      className="user-avatar-initial"
                      style={{
                        backgroundColor: getAvatarColor(partnerName),
                        color: '#ffffff',
                        width: '36px',
                        height: '36px',
                        fontSize: '13px'
                      }}
                    >
                      {partnerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="chat-room-info">
                      <div className="room-meta-row">
                        <span className="room-partner-name">u/{partnerName}</span>
                        <span className="room-last-time">{formatLastMsgTime(chat.lastMessageAt)}</span>
                      </div>
                      <p className="room-last-message">{chat.lastMessage || 'Sent a message'}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Message Window */}
      <div className="chat-messages-window">
        {selectedChat ? (
          <>
            {/* Active Chat Header */}
            <div className="messages-window-header">
              <div 
                className="user-avatar-initial"
                style={{
                  backgroundColor: getAvatarColor(getPartnerName(selectedChat)),
                  color: '#ffffff',
                  width: '36px',
                  height: '36px',
                  fontSize: '13px'
                }}
              >
                {getPartnerName(selectedChat).charAt(0).toUpperCase()}
              </div>
              <div className="header-partner-meta">
                <span className="partner-name">u/{getPartnerName(selectedChat)}</span>
                <span className="partner-status">Direct Message</span>
              </div>
            </div>

            {/* Messages Body */}
            <div className="messages-window-body">
              <div className="messages-scroll-area">
                {messages.map((msg) => {
                  const isMe = msg.sender === currentUser;
                  return (
                    <div key={msg.id} className={`message-bubble-row ${isMe ? 'me' : 'them'}`}>
                      {!isMe && (
                        <div 
                          className="user-avatar-initial message-avatar"
                          style={{
                            backgroundColor: getAvatarColor(msg.sender),
                            color: '#ffffff',
                            width: '24px',
                            height: '24px',
                            fontSize: '9px',
                            marginRight: '8px'
                          }}
                        >
                          {msg.sender.charAt(0).toUpperCase()}
                        </div>
                      )}
                      
                      <div className="message-bubble-wrapper">
                        <div className="message-bubble">
                          <p>{msg.text}</p>
                        </div>
                        <span className="message-time">{formatTime(msg.createdAt)}</span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Footer */}
            <div className="messages-window-footer">
              <form onSubmit={handleSendMessage} className="chat-input-form">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Message u/${getPartnerName(selectedChat)}...`}
                  className="chat-input-field"
                />
                <button type="submit" className="btn-chat-send" disabled={!inputText.trim()}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="chat-window-placeholder">
            <div className="placeholder-icon">💬</div>
            <h3>Your Messages</h3>
            <p>Select a conversation from the sidebar or visit another user's profile to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  );
}
