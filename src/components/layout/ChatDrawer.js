import React, { useRef, useEffect } from 'react';
import {
  Drawer, Box, Typography, TextField, Button, Avatar, IconButton,
  Badge, CircularProgress, Paper, Divider
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PetsIcon from '@mui/icons-material/Pets';
import ChatIcon from '@mui/icons-material/Chat';  // Added missing import
import { GlassPaper, GlassButton } from '../common';  // Moved to top

const ChatDrawer = ({
  open,
  onClose,
  user,
  conversations,
  activeChat,
  messages,
  newMessage,
  setNewMessage,
  unreadCount,
  loading,
  onSendMessage,
  onOpenChat,
  onCloseChat,
  getImageUrl
}) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Drawer 
      anchor="right" 
      open={open} 
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(30px)',
            borderLeft: '1px solid rgba(255,255,255,0.2)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.06)',
            width: { xs: '100%', sm: 420 },
          }
        }
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ 
          p: 2.5, 
          background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
        }}>
          {activeChat ? (
            <>
              <IconButton color="inherit" onClick={onCloseChat} size="small">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="h6" sx={{ flexGrow: 1, ml: 1, fontWeight: 500 }}>
                {activeChat.petName ? `🐾 ${activeChat.petName}` : 'Chat'}
              </Typography>
            </>
          ) : (
            <Typography variant="h6" sx={{ fontWeight: 500 }}>Messages</Typography>
          )}
          <IconButton color="inherit" onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {!activeChat ? (
          /* Conversations List */
          <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
            {conversations.length === 0 ? (
              <Box sx={{ textAlign: 'center', mt: 8 }}>
                <Box sx={{ 
                  width: 80, 
                  height: 80, 
                  borderRadius: '50%',
                  background: 'rgba(99,102,241,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 3,
                }}>
                  <PetsIcon sx={{ fontSize: 40, color: '#6366f1' }} />
                </Box>
                <Typography variant="h6" sx={{ color: '#1e293b', fontWeight: 500 }}>No conversations yet</Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                  Start by chatting with a seller about a pet!
                </Typography>
              </Box>
            ) : (
              conversations.map((conv, index) => {
                const isPetChat = conv.petId && conv.petName;
                return (
                  <GlassPaper 
                    key={conv.conversationKey || index} 
                    onClick={() => onOpenChat(conv)}
                    sx={{ 
                      p: 2, 
                      mb: 2, 
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': { 
                        transform: 'scale(1.02)',
                        background: 'rgba(255,255,255,0.2)',
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {conv.petImage ? (
                        <Avatar src={getImageUrl(conv.petImage)} variant="rounded" sx={{ width: 52, height: 52, borderRadius: '12px' }} />
                      ) : (
                        <Avatar sx={{ 
                          bgcolor: isPetChat ? 'rgba(99,102,241,0.15)' : 'rgba(100,116,139,0.1)', 
                          width: 52, 
                          height: 52,
                          borderRadius: '12px',
                        }}>
                          {isPetChat ? <PetsIcon sx={{ color: '#6366f1' }} /> : <ChatIcon sx={{ color: '#94a3b8' }} />}
                        </Avatar>
                      )}
                      <Box sx={{ flexGrow: 1 }}>
                        {isPetChat ? (
                          <>
                            <Typography variant="body1" fontWeight={600} color="#1e293b">
                              🐾 {conv.petName}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              with {conv.otherUserName}
                            </Typography>
                          </>
                        ) : (
                          <Typography variant="body1" fontWeight={600} color="#1e293b">
                            {conv.otherUserName}
                          </Typography>
                        )}
                        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.5 }}>
                          {conv.lastMessageSenderId === user?.id ? 'You: ' : ''}{conv.lastMessage}
                        </Typography>
                      </Box>
                      {conv.unreadCount > 0 && (
                        <Badge 
                          badgeContent={conv.unreadCount} 
                          color="error"
                          sx={{
                            '& .MuiBadge-badge': {
                              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                              boxShadow: '0 2px 10px rgba(239,68,68,0.3)',
                            }
                          }}
                        />
                      )}
                    </Box>
                  </GlassPaper>
                );
              })
            )}
          </Box>
        ) : (
          /* Active Chat */
          <>
            <Box sx={{ p: 2, borderBottom: '1px solid rgba(255,255,255,0.1)', bgcolor: 'rgba(255,255,255,0.05)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {activeChat.petImage ? (
                  <Avatar src={getImageUrl(activeChat.petImage)} variant="rounded" sx={{ width: 48, height: 48, borderRadius: '12px' }} />
                ) : (
                  <Avatar sx={{ bgcolor: 'rgba(99,102,241,0.15)', width: 48, height: 48, borderRadius: '12px' }}>
                    <PetsIcon sx={{ color: '#6366f1' }} />
                  </Avatar>
                )}
                <Box>
                  {activeChat.petName ? (
                    <>
                      <Typography variant="body1" fontWeight={600} color="#1e293b">
                        🐾 {activeChat.petName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        with <strong>{activeChat.otherUserName}</strong>
                      </Typography>
                    </>
                  ) : (
                    <Typography variant="body1" fontWeight={600} color="#1e293b">
                      {activeChat.otherUserName}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>

            {/* Adoption Status Bar - will be handled by parent */}
            {activeChat.petId && (
              <Box sx={{ p: 2, bgcolor: 'rgba(251,191,36,0.08)', borderBottom: '1px solid rgba(251,191,36,0.15)' }}>
                {/* Content passed from parent via render prop or children */}
              </Box>
            )}

            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2, bgcolor: 'rgba(0,0,0,0.02)' }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <CircularProgress size={30} sx={{ color: '#6366f1' }} />
                </Box>
              ) : messages.length === 0 ? (
                <Box sx={{ textAlign: 'center', mt: 8 }}>
                  <Box sx={{ 
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%',
                    background: 'rgba(99,102,241,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}>
                    <PetsIcon sx={{ fontSize: 30, color: '#6366f1' }} />
                  </Box>
                  <Typography color="textSecondary">
                    {activeChat.petName ? `Start a conversation about ${activeChat.petName} 🐾` : 'No messages yet'}
                  </Typography>
                </Box>
              ) : (
                messages.map((msg, index) => {
                  const isSentByMe = msg.senderId === user?.id;
                  return (
                    <Box key={index} sx={{ display: 'flex', justifyContent: isSentByMe ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                      {!isSentByMe && (
                        <Avatar sx={{ width: 30, height: 30, bgcolor: '#6366f1', mr: 1, fontSize: '0.75rem', fontWeight: 500 }}>
                          {activeChat?.otherUserName?.[0]?.toUpperCase()}
                        </Avatar>
                      )}
                      <Box sx={{ maxWidth: '70%' }}>
                        <Paper sx={{ 
                          p: 1.5, 
                          borderRadius: isSentByMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                          bgcolor: isSentByMe ? '#6366f1' : 'rgba(255,255,255,0.9)',
                          backdropFilter: isSentByMe ? 'none' : 'blur(10px)',
                          color: isSentByMe ? 'white' : '#1e293b',
                          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                        }}>
                          <Typography variant="body2">{msg.content}</Typography>
                          <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mt: 0.5, fontSize: '0.6rem', textAlign: 'right' }}>
                            {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {isSentByMe && ' ✓✓'}
                          </Typography>
                        </Paper>
                      </Box>
                      {isSentByMe && (
                        <Avatar sx={{ width: 30, height: 30, bgcolor: '#22c55e', ml: 1, fontSize: '0.75rem', fontWeight: 500 }}>
                          {user?.firstName?.[0]?.toUpperCase()}
                        </Avatar>
                      )}
                    </Box>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </Box>

            <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.1)', bgcolor: 'rgba(255,255,255,0.05)' }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField 
                  fullWidth 
                  size="small" 
                  placeholder={activeChat.petName ? `Message about ${activeChat.petName}...` : "Type a message..."}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      onSendMessage();
                    }
                  }}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: 30,
                      background: 'rgba(255,255,255,0.6)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                    } 
                  }}
                />
                <GlassButton 
                  onClick={onSendMessage} 
                  disabled={!newMessage.trim()}
                  sx={{ minWidth: 'auto', px: 2, borderRadius: '50%', width: 48, height: 48 }}
                >
                  <SendIcon fontSize="small" />
                </GlassButton>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
};

export default ChatDrawer;