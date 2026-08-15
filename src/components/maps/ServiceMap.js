import React, { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ServiceMap = ({ services, userLocation }) => {
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapRef.current && document.getElementById('service-map')) {
      const center = userLocation 
        ? [userLocation.latitude, userLocation.longitude] 
        : [13.083754, 77.637037];
      
      mapRef.current = L.map('service-map', {
        zoomControl: false,
      }).setView(center, 13);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        opacity: 0.8,
      }).addTo(mapRef.current);
    }

    if (mapRef.current) {
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];

      if (userLocation) {
        const userMarker = L.marker([userLocation.latitude, userLocation.longitude], {
          icon: L.divIcon({
            className: 'custom-div-icon',
            html: '<div style="background:linear-gradient(135deg,#6366f1,#4f46e5);width:16px;height:16px;border-radius:50%;border:3px solid rgba(255,255,255,0.8);box-shadow:0 0 20px rgba(99,102,241,0.5);"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
          })
        }).addTo(mapRef.current);
        userMarker.bindPopup('📍 You are here');
        markersRef.current.push(userMarker);
      }

      services.forEach(service => {
        if (service.latitude && service.longitude) {
          const icon = L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background:linear-gradient(135deg,#a78bfa,#7c3aed);width:12px;height:12px;border-radius:50%;border:2px solid rgba(255,255,255,0.6);box-shadow:0 0 15px rgba(124,58,237,0.3);"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
          });

          const marker = L.marker([service.latitude, service.longitude], { icon })
            .addTo(mapRef.current);
          
          marker.bindPopup(`
            <div style="font-family:system-ui;padding:4px;">
              <strong style="color:#1e293b;">${service.name}</strong><br>
              <span style="color:#64748b;font-size:13px;">${service.address || 'Address not available'}</span><br>
              <span style="color:#6366f1;font-size:12px;font-weight:500;">${service.distanceKm} km away</span>
            </div>
          `);
          
          markersRef.current.push(marker);
        }
      });

      if (markersRef.current.length > 0) {
        const group = L.featureGroup(markersRef.current);
        mapRef.current.fitBounds(group.getBounds(), { padding: [50, 50] });
      }

      setTimeout(() => mapRef.current?.invalidateSize(), 100);
    }

    return () => {
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
    };
  }, [services, userLocation]);

  return (
    <Box 
      id="service-map" 
      sx={{ 
        height: '480px', 
        width: '100%', 
        borderRadius: '20px',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.15)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
      }} 
    />
  );
};

export default ServiceMap;