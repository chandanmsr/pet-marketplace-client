import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Grid, FormControl, InputLabel, Select,
  MenuItem, InputAdornment, Box, Alert, Typography
} from '@mui/material';
import { GlassPaper, GlassButton } from '../..';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import AddIcon from '@mui/icons-material/Add';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const CreatePetDialog = ({ 
  open, 
  onClose, 
  onSubmit, 
  userLocation,
  newPet,
  setNewPet,
  vaccinations,
  setVaccinations,
  imageFiles,
  setImageFiles,
  imagePreview,
  setImagePreview,
  selectedLocation,
  setSelectedLocation,
  gettingLocation,
  getCurrentLocation
}) => {
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (open && userLocation) {
      setTimeout(() => initializeMap(), 300);
    }
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [open, userLocation]);

  const initializeMap = () => {
    const mapContainer = document.getElementById('pet-location-map');
    if (!mapContainer) return;
    const center = selectedLocation || userLocation || { latitude: 13.083754, longitude: 77.637037 };
    if (!mapRef.current) {
      mapRef.current = L.map('pet-location-map').setView([center.latitude, center.longitude], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { 
        attribution: '&copy; OpenStreetMap',
        opacity: 0.7,
      }).addTo(mapRef.current);
      mapRef.current.on('click', (e) => {
        const { lat, lng } = e.latlng;
        setSelectedLocation({ latitude: lat, longitude: lng });
        updateMarker(lat, lng);
      });
    }
    if (!markerRef.current) {
      markerRef.current = L.marker([center.latitude, center.longitude], { draggable: true }).addTo(mapRef.current);
      markerRef.current.on('dragend', () => {
        const pos = markerRef.current.getLatLng();
        setSelectedLocation({ latitude: pos.lat, longitude: pos.lng });
      });
    }
    mapRef.current.setView([center.latitude, center.longitude], 15);
    setTimeout(() => mapRef.current?.invalidateSize(), 100);
  };

  const updateMarker = (lat, lng) => {
    if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
    else if (mapRef.current) {
      markerRef.current = L.marker([lat, lng], { draggable: true }).addTo(mapRef.current);
      markerRef.current.on('dragend', () => {
        const pos = markerRef.current.getLatLng();
        setSelectedLocation({ latitude: pos.lat, longitude: pos.lng });
      });
    }
  };

  const handleImageSelect = (files) => {
    const fileArray = Array.from(files).slice(0, 5);
    setImageFiles(fileArray);
    setImagePreview(fileArray.map(file => URL.createObjectURL(file)));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <GlassPaper sx={{ p: 3 }}>
        <DialogTitle sx={{ fontWeight: 600, color: '#1e293b', px: 0 }}>List a Pet for Sale</DialogTitle>
        <DialogContent sx={{ px: 0 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField 
                fullWidth 
                label="Pet Name" 
                value={newPet.name}
                onChange={(e) => setNewPet({...newPet, name: e.target.value})} 
                sx={{ 
                  mt: 1,
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }
                }}
                required 
              />
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel sx={{ color: '#64748b' }}>Species</InputLabel>
                <Select 
                  value={newPet.species} 
                  onChange={(e) => setNewPet({...newPet, species: e.target.value})} 
                  label="Species"
                  sx={{ 
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <MenuItem value="Dog">Dog</MenuItem>
                  <MenuItem value="Cat">Cat</MenuItem>
                  <MenuItem value="Bird">Bird</MenuItem>
                  <MenuItem value="Rabbit">Rabbit</MenuItem>
                  <MenuItem value="Fish">Fish</MenuItem>
                  <MenuItem value="Hamster">Hamster</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
              <TextField 
                fullWidth 
                label="Breed" 
                value={newPet.breed}
                onChange={(e) => setNewPet({...newPet, breed: e.target.value})} 
                sx={{ 
                  mt: 2,
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }
                }}
                required 
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField 
                    fullWidth 
                    label="Age (months)" 
                    type="number" 
                    value={newPet.age}
                    onChange={(e) => setNewPet({...newPet, age: e.target.value})} 
                    sx={{ 
                      mt: 2,
                      '& .MuiOutlinedInput-root': { 
                        borderRadius: '12px',
                        background: 'rgba(255,255,255,0.6)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)',
                      }
                    }}
                    required 
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField 
                    fullWidth 
                    label="Price (₹)" 
                    type="number" 
                    value={newPet.price}
                    onChange={(e) => setNewPet({...newPet, price: e.target.value})} 
                    sx={{ 
                      mt: 2,
                      '& .MuiOutlinedInput-root': { 
                        borderRadius: '12px',
                        background: 'rgba(255,255,255,0.6)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)',
                      }
                    }}
                    required
                    slotProps={{
                      input: {
                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                      }
                    }}
                  />
                </Grid>
              </Grid>
              <TextField 
                fullWidth 
                label="Description" 
                multiline 
                rows={2} 
                value={newPet.description}
                onChange={(e) => setNewPet({...newPet, description: e.target.value})} 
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
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" sx={{ mt: 1, mb: 1, fontWeight: 500, color: '#1e293b' }}>
                Select Pet Location
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Button 
                  variant="outlined" 
                  startIcon={<MyLocationIcon />} 
                  onClick={getCurrentLocation} 
                  disabled={gettingLocation}
                  sx={{ 
                    borderRadius: '12px', 
                    textTransform: 'none',
                    borderColor: 'rgba(99,102,241,0.3)',
                    color: '#6366f1',
                    '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
                  }}
                >
                  {gettingLocation ? 'Getting...' : 'Use My Location'}
                </Button>
              </Box>
              <Box id="pet-location-map" sx={{ height: 250, borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)', mb: 2 }} />
              {selectedLocation && (
                <Alert severity="success" sx={{ mb: 1, borderRadius: '12px' }}>
                  <Typography variant="body2">
                    Selected: {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                  </Typography>
                </Alert>
              )}
              <TextField 
                fullWidth 
                label="Location Description" 
                value={newPet.locationDescription}
                onChange={(e) => setNewPet({...newPet, locationDescription: e.target.value})} 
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
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 500, color: '#1e293b' }} gutterBottom>
                  Pet Images (max 5)
                </Typography>
                <Button 
                  variant="outlined" 
                  component="label" 
                  startIcon={<AddIcon />} 
                  size="small" 
                  sx={{ 
                    borderRadius: '12px', 
                    textTransform: 'none',
                    borderColor: 'rgba(99,102,241,0.3)',
                    color: '#6366f1',
                    '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
                  }}
                >
                  Upload Images
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple 
                    hidden 
                    onChange={(e) => handleImageSelect(e.target.files)} 
                  />
                </Button>
                {imagePreview.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                    {imagePreview.map((preview, i) => (
                      <img 
                        key={i} 
                        src={preview} 
                        alt={`Preview ${i}`} 
                        style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: '8px' }} 
                      />
                    ))}
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 0, pb: 0 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
          <GlassButton onClick={onSubmit}>List Pet</GlassButton>
        </DialogActions>
      </GlassPaper>
    </Dialog>
  );
};

export default CreatePetDialog;