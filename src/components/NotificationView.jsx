import React, { useEffect } from 'react';

export default function NotificationView({
  notifications,
  onNotificationClick,
  onMarkAllAsRead,
  currentUser,
  isDark
}) {
  // 알림 뷰에 들어오는 순간 모든 알림을 읽음 처리
  useEffect(() => {
    if (onMarkAllAsRead) {
      onMarkAllAsRead();
    }
  }, [onMarkAllAsRead]);

  // 경과 시간 포맷팅 헬퍼
  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // 알림 타입별 아이콘 렌더러
  const renderIcon = (type) => {
    switch (type) {
      case 'comment':
        return (
          <div className="noti-icon-wrapper comment-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
        );
      case 'follow':
        return (
          <div className="noti-icon-wrapper follow-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
          </div>
        );
      case 'upvote_milestone':
        return (
          <div className="noti-icon-wrapper milestone-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
          </div>
        );
      default:
        return (
          <div className="noti-icon-wrapper default-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
          </div>
        );
    }
  };

  // 알림 타입별 메시지 렌더러
  const renderMessage = (noti) => {
    switch (noti.type) {
      case 'comment':
        return (
          <span>
            <strong>u/{noti.sender}</strong> commented on your snippet <strong>"{noti.targetTitle}"</strong>
          </span>
        );
      case 'follow':
        return (
          <span>
            <strong>u/{noti.sender}</strong> started following you!
          </span>
        );
      case 'upvote_milestone':
        return (
          <span>
            Your snippet <strong>"{noti.targetTitle}"</strong> achieved an upvote milestone!
          </span>
        );
      default:
        return <span>You received a new social notification.</span>;
    }
  };

  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <h2 className="notifications-title">🔔 Notification Center</h2>
        <p className="notifications-subtitle">Stay updated with your social interactions on r/Snipper.</p>
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state" style={{ display: 'block', marginTop: '32px' }}>
          <h3>No notifications yet</h3>
          <p>When other developers comment on your code or follow you, you will see notifications here.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((noti) => (
            <div
              key={noti.id}
              className={`notification-item ${!noti.read ? 'unread' : ''}`}
              onClick={() => onNotificationClick(noti)}
            >
              {renderIcon(noti.type)}
              <div className="notification-content">
                <div className="notification-message">{renderMessage(noti)}</div>
                <div className="notification-time">{formatTime(noti.createdAt)}</div>
              </div>
              {!noti.read && <div className="unread-dot"></div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
