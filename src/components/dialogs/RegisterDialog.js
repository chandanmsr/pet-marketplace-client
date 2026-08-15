import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Grid, RadioGroup, FormControlLabel,
  Radio, FormControl, Typography, Box
} from '@mui/material';
import { GlassPaper, GlassButton } from '../..';

const RegisterDialog = ({ open, onClose, onRegister, userLocation }) => {
  const [formData, setFormData] = useState({
    email: '', password: '', firstName: '', lastName: '',
    phoneNumber: '', role: 'Buyer', shopName: '', sellerDescription: ''
  });

  const handleSubmit = () => {
    const payload = { ...formData, latitude: userLocation?.latitude, longitude: userLocation?.longitude };
    onRegister(payload);
    setFormData({
      email: '', password: '', firstName: '', lastName: '',
      phoneNumber: '', role: 'Buyer', shopName: '', sellerDescription: ''
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <GlassPaper sx={{ p: 3 }}>
        <DialogTitle sx={{ fontWeight: 600, color: '#1e293b', px: 0 }}>Create Account</DialogTitle>
        <DialogContent sx={{ px: 0 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField 
                fullWidth 
                label="First Name" 
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})} 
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
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                fullWidth 
                label="Last Name" 
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})} 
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
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Email" 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Password" 
                type="password" 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})} 
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Phone Number" 
                value={formData.phoneNumber}
                onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} 
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl component="fieldset" sx={{ mt: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 500, color: '#1e293b' }}>Account Type</Typography>
                <RadioGroup 
                  row 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <FormControlLabel value="Buyer" control={<Radio />} label="Buyer" />
                  <FormControlLabel value="Seller" control={<Radio />} label="Seller" />
                </RadioGroup>
              </FormControl>
            </Grid>
            {formData.role === 'Seller' && (
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="Shop Name" 
                  value={formData.shopName}
                  onChange={(e) => setFormData({...formData, shopName: e.target.value})} 
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.6)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                    }
                  }}
                />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 0, pb: 0 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
          <GlassButton onClick={handleSubmit}>Register</GlassButton>
        </DialogActions>
      </GlassPaper>
    </Dialog>
  );
};

export default RegisterDialog;