import React from 'react';
import { Box, Typography } from '@mui/material';
import PetsIcon from '@mui/icons-material/Pets';

const Logo = ({ height = 42, showText = true }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <img 
        src="/logo.png" 
        alt="PetMarket"
        srcSet="/logo@2x.png 2x"
        style={{ 
          height: typeof height === 'object' ? height : `${height}px`,
          width: 'auto',
          maxWidth: typeof height === 'object' ? '180px' : '200px',
          objectFit: 'contain',
          borderRadius: '8px',
        }}
        onError={(e) => {
          e.target.style.display = 'none';
          const fallback = document.getElementById('logo-fallback');
          if (fallback) fallback.style.display = 'flex';
        }}
      />
      <PetsIcon 
        id="logo-fallback"
        sx={{ 
          fontSize: 32, 
          color: '#6366f1',
          display: 'none',
        }} 
      />
      {showText && (
        <Typography variant="h6" sx={{ 
          fontWeight: 700, 
          color: '#1e293b',
          letterSpacing: '-0.5px',
          background: 'linear-gradient(135deg, #1e293b, #475569)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: { xs: 'none', sm: 'block' },
        }}>
          PetMarket
        </Typography>
      )}
    </Box>
  );
};

export default Logo;