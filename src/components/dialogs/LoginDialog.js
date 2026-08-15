import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box
} from '@mui/material';
import { GlassPaper, GlassButton } from '../..';

const LoginDialog = ({ open, onClose, onLogin }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleSubmit = () => {
    onLogin(formData);
    setFormData({ email: '', password: '' });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <GlassPaper sx={{ p: 3 }}>
        <DialogTitle sx={{ fontWeight: 600, color: '#1e293b', px: 0 }}>Welcome Back</DialogTitle>
        <DialogContent sx={{ px: 0 }}>
          <TextField 
            fullWidth 
            label="Email" 
            type="email" 
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})} 
            sx={{ 
              mt: 1,
              '& .MuiOutlinedInput-root': { 
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
              }
            }}
          />
          <TextField 
            fullWidth 
            label="Password" 
            type="password" 
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})} 
            sx={{ 
              mt: 2,
              '& .MuiOutlinedInput-root': { 
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 0, pb: 0 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
          <GlassButton onClick={handleSubmit}>Login</GlassButton>
        </DialogActions>
      </GlassPaper>
    </Dialog>
  );
};

export default LoginDialog;