import React, { useState } from 'react';
import {
  Toolbar, Tabs, Tab, Box, IconButton, Avatar, Menu, MenuItem,
  Badge, Divider, Button
} from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import { GlassAppBar, GlassButton, Logo } from '../..';

const Navbar = ({ 
  user, 
  tabValue, 
  setTabValue, 
  unreadCount, 
  onChatOpen, 
  onCreatePetOpen,
  onLoginOpen,
  onRegisterOpen,
  onLogout
}) => {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleTabChange = (e, v) => {
    const maxTab = user ? (user.role === 'Buyer' ? 2 : 2) : 1;
    if (v <= maxTab) {
      setTabValue(v);
    }
  };

  return (
    <GlassAppBar position="sticky">
      <Toolbar sx={{ maxWidth: '1200px', mx: 'auto', width: '100%', px: { xs: 2, sm: 3 }, py: 1 }}>
        <Logo height={{ xs: 32, sm: 38, md: 42 }} />
        
        <Box sx={{ flexGrow: 1 }} />
        
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          sx={{ 
            '& .MuiTab-root': { 
              textTransform: 'none', 
              fontWeight: 500,
              fontSize: '0.875rem',
              color: '#64748b',
              minHeight: 48,
              '&.Mui-selected': { 
                color: '#6366f1',
                fontWeight: 600,
              }
            },
            '& .MuiTabs-indicator': { 
              backgroundColor: '#6366f1',
              height: 3,
              borderRadius: '3px 3px 0 0',
            }
          }}
        >
          <Tab label="Marketplace" value={0} />
          <Tab label="Services" value={1} />
          {user && user.role === 'Buyer' && <Tab label="My Pets" value={2} />}
          {user && (user.role === 'Seller' || user.role === 'Admin') && <Tab label="My Listings" value={2} />}
        </Tabs>
        
        <Box sx={{ ml: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          {user ? (
            <>
              {(user.role === 'Seller' || user.role === 'Admin') && (
                <GlassButton 
                  startIcon={<AddIcon />} 
                  onClick={onCreatePetOpen}
                  size="small"
                >
                  Sell Pet
                </GlassButton>
              )}
              <IconButton 
                onClick={onChatOpen} 
                sx={{ 
                  color: '#64748b',
                  '&:hover': { background: 'rgba(99,102,241,0.1)' },
                }}
              >
                <Badge badgeContent={unreadCount} color="error">
                  <ChatIcon />
                </Badge>
              </IconButton>
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                <Avatar sx={{ 
                  width: 36, 
                  height: 36, 
                  bgcolor: '#6366f1',
                  boxShadow: '0 2px 10px rgba(99,102,241,0.3)',
                }}>
                  {user.firstName?.[0]?.toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu 
                anchorEl={anchorEl} 
                open={Boolean(anchorEl)} 
                onClose={() => setAnchorEl(null)}
                slotProps={{
                  paper: {
                    sx: {
                      background: 'rgba(255,255,255,0.9)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '16px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                      minWidth: 180,
                    }
                  }
                }}
              >
                <MenuItem disabled sx={{ fontWeight: 500, color: '#1e293b' }}>
                  <PersonIcon sx={{ mr: 1, fontSize: 18 }} />
                  {user.firstName} ({user.role})
                </MenuItem>
                <Divider sx={{ my: 1 }} />
                <MenuItem onClick={onLogout} sx={{ color: '#ef4444' }}>
                  <LogoutIcon sx={{ mr: 1, fontSize: 18 }} /> Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button 
                onClick={onLoginOpen} 
                sx={{ 
                  color: '#64748b', 
                  fontWeight: 500, 
                  textTransform: 'none',
                  '&:hover': { background: 'rgba(99,102,241,0.08)' },
                }}
              >
                Login
              </Button>
              <GlassButton onClick={onRegisterOpen}>
                Register
              </GlassButton>
            </>
          )}
        </Box>
      </Toolbar>
    </GlassAppBar>
  );
};

export default Navbar;