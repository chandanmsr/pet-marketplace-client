import React, { useState, useEffect, useRef } from 'react';
import {
  Container, AppBar, Toolbar, Typography, Button, Box,
  Tabs, Tab, Chip, IconButton, Avatar, Menu, MenuItem,
  CircularProgress, Grid, Card, CardContent, CardActions,
  CardMedia, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Slider, InputAdornment, Select, FormControl,
  InputLabel, RadioGroup, FormControlLabel, Radio, Alert,
  ToggleButton, ToggleButtonGroup, Badge, Divider, Drawer,
  List, ListItem, ListItemAvatar, ListItemText, Paper,
  Switch
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Toaster, toast } from 'react-hot-toast';
import PetsIcon from '@mui/icons-material/Pets';
import LogoutIcon from '@mui/icons-material/Logout';
import AddIcon from '@mui/icons-material/Add';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import HistoryIcon from '@mui/icons-material/History';
import ViewListIcon from '@mui/icons-material/ViewList';
import MapIcon from '@mui/icons-material/Map';
import StorefrontIcon from '@mui/icons-material/Storefront';
import PersonIcon from '@mui/icons-material/Person';
import api from './services/api';
import * as signalR from '@microsoft/signalr';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ============ STYLED COMPONENTS ============

const GlassCard = styled(Card)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.15)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
  borderRadius: '20px',
  transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
    border: '1px solid rgba(255, 255, 255, 0.4)',
  }
}));

const GlassButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.9), rgba(79, 70, 229, 0.9))',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)',
  color: 'white',
  transition: 'all 0.3s ease',
  borderRadius: '12px',
  textTransform: 'none',
  fontWeight: 500,
  padding: '10px 24px',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 25px rgba(99, 102, 241, 0.4)',
    background: 'linear-gradient(135deg, rgba(99, 102, 241, 1), rgba(79, 70, 229, 1))',
  },
  '&:active': {
    transform: 'translateY(0px)',
  }
}));

const GlassPaper = styled(Paper)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.12)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.15)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.06)',
  borderRadius: '20px',
  overflow: 'hidden',
}));

const GlassAppBar = styled(AppBar)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.08)',
  backdropFilter: 'blur(30px)',
  WebkitBackdropFilter: 'blur(30px)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.05)',
}));

const GlassChip = styled(Chip)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.15)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: '#1e293b',
  fontWeight: 500,
  '& .MuiChip-label': {
    padding: '4px 12px',
  }
}));

const GlassListItem = styled(Box)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.06)',
  backdropFilter: 'blur(10px)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
  transition: 'all 0.3s ease',
  cursor: 'pointer',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.12)',
    transform: 'translateX(6px)',
  }
}));

// ============ MAP COMPONENT ============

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

// ============ MAIN APP ============

function App() {
  // ============ STATE ============
  const [user, setUser] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [servicesView, setServicesView] = useState('list');
  
  // Dialog states
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [createPetOpen, setCreatePetOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [editPetOpen, setEditPetOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [addVaccinationOpen, setAddVaccinationOpen] = useState(false);
  const [vaccinationHistoryOpen, setVaccinationHistoryOpen] = useState(false);
  
  // Data states
  const [pets, setPets] = useState([]);
  const [services, setServices] = useState([]);
  const [myPets, setMyPets] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filter states
  const [radius, setRadius] = useState(50);
  const [serviceType, setServiceType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [species, setSpecies] = useState('');
  
  // Auth states
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    email: '', password: '', firstName: '', lastName: '',
    phoneNumber: '', role: 'Buyer', shopName: '', sellerDescription: ''
  });
  
  // Pet form states
  const [newPet, setNewPet] = useState({
    name: '', species: 'Dog', breed: '', age: 0, price: 0,
    description: '', lastVaccinationDate: new Date().toISOString().split('T')[0],
    nextVaccinationDate: '', isVaccinated: false, locationDescription: '', medicalHistory: ''
  });
  const [vaccinations, setVaccinations] = useState([]);
  const [newVaccination, setNewVaccination] = useState({
    vaccineName: '', vaccinationDate: new Date().toISOString().split('T')[0],
    nextDueDate: '', veterinarianName: '', clinicName: '', notes: ''
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  
  // Map refs
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  
  // Selection states
  const [selectedPetForRename, setSelectedPetForRename] = useState(null);
  const [newPetName, setNewPetName] = useState('');
  const [selectedPetForEdit, setSelectedPetForEdit] = useState(null);
  const [selectedPetForDelete, setSelectedPetForDelete] = useState(null);
  const [editPetData, setEditPetData] = useState({
    name: '', species: 'Dog', breed: '', age: 0, price: 0,
    description: '', locationDescription: '', medicalHistory: '',
    isVaccinated: false, lastVaccinationDate: '', nextVaccinationDate: ''
  });
  const [selectedPetForVaccination, setSelectedPetForVaccination] = useState(null);
  const [selectedPetVaccinations, setSelectedPetVaccinations] = useState([]);
  
  // Chat states
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatLoading, setChatLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [connection, setConnection] = useState(null);

  // ============ EFFECTS ============
  
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = { latitude: position.coords.latitude, longitude: position.coords.longitude };
          setUserLocation(location);
          setSelectedLocation(location);
        },
        () => {
          const defaultLocation = { latitude: 13.083754, longitude: 77.637037 };
          setUserLocation(defaultLocation);
          setSelectedLocation(defaultLocation);
        }
      );
    } else {
      const defaultLocation = { latitude: 13.083754, longitude: 77.637037 };
      setUserLocation(defaultLocation);
      setSelectedLocation(defaultLocation);
    }
  }, []);

  // Reset tab when user changes
  useEffect(() => {
    if (!user) {
      setTabValue(0);
    }
    if (user && tabValue === 2) {
      if (user.role !== 'Buyer' && user.role !== 'Seller' && user.role !== 'Admin') {
        setTabValue(0);
      }
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      const token = localStorage.getItem('token');
      const newConnection = new signalR.HubConnectionBuilder()
        .withUrl('http://localhost:5102/chatHub', {
          accessTokenFactory: () => token,
          withCredentials: true,
          transport: signalR.HttpTransportType.WebSocket | signalR.HttpTransportType.LongPolling
        })
        .withAutomaticReconnect()
        .configureLogging(signalR.LogLevel.Information)
        .build();

      newConnection.on('ReceiveMessage', (message) => {
        if (activeChat && 
            (message.senderId === activeChat.otherUserId || message.receiverId === activeChat.otherUserId) &&
            message.petId === activeChat.petId) {
          setMessages(prev => [...prev, message]);
          setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
        fetchConversations();
        fetchUnreadCount();
      });

      newConnection.on('MessageSent', (message) => {
        if (activeChat && 
            message.receiverId === activeChat.otherUserId &&
            message.petId === activeChat.petId) {
          setMessages(prev => [...prev, message]);
          setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
      });

      newConnection.on('UnreadCountUpdated', (count) => {
        setUnreadCount(count);
      });

      newConnection.start()
        .then(() => {
          console.log('SignalR connected!');
          setConnection(newConnection);
        })
        .catch(err => console.error('SignalR connection failed:', err));

      return () => {
        newConnection.stop();
      };
    }
  }, [user, activeChat]);

  useEffect(() => {
    if (tabValue === 0 && userLocation) fetchPets();
    if (tabValue === 1 && userLocation) fetchServices();
    if (tabValue === 2 && user) {
      if (user.role === 'Buyer') fetchMyPets();
      else fetchMyListings();
    }
  }, [tabValue, userLocation, radius, serviceType, species, user]);

  useEffect(() => {
    if (user) {
      fetchConversations();
      fetchUnreadCount();
      const interval = setInterval(() => {
        fetchUnreadCount();
        fetchConversations();
        if (activeChat) {
          fetchMessages(activeChat.otherUserId, activeChat.petId);
        }
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [user, activeChat]);

  useEffect(() => {
    if (createPetOpen && userLocation) {
      setTimeout(() => initializeMap(), 300);
    }
  }, [createPetOpen, userLocation]);

  // ============ API CALLS ============
  
  const fetchPets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (userLocation) { 
        params.latitude = userLocation.latitude; 
        params.longitude = userLocation.longitude; 
      }
      if (radius) params.radiusKm = radius;
      if (species && species !== '' && species !== 'Other') params.species = species;
      const response = await api.get('/pets', { params });
      setPets(response.data || []);
    } catch (error) { 
      console.error('Error fetching pets:', error); 
      toast.error('Failed to load pets');
    } finally { 
      setLoading(false); 
    }
  };

  const fetchServices = async () => {
    setLoading(true);
    try {
      const endpoint = serviceType === 'all' ? 'all' : serviceType;
      const response = await api.get(`/serviceproviders/${endpoint}`, {
        params: { 
          latitude: userLocation?.latitude, 
          longitude: userLocation?.longitude, 
          radiusKm: radius 
        }
      });
      setServices(response.data || []);
    } catch (error) { 
      console.error('Error fetching services:', error); 
      toast.error('Failed to load services');
    } finally { 
      setLoading(false); 
    }
  };

  const fetchMyPets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/pets/my-pets');
      setMyPets(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching my pets:', error);
      setMyPets([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyListings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/pets/my-listings');
      setMyListings(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching listings:', error);
      setMyListings([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await api.get('/chat/conversations');
      setConversations(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const fetchMessages = async (otherUserId, petId) => {
    setChatLoading(true);
    try {
      const url = petId ? `/chat/messages/${otherUserId}/${petId}` : `/chat/messages/${otherUserId}`;
      const response = await api.get(url);
      setMessages(response.data || []);
      setTimeout(() => { 
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
      }, 200);
    } catch (error) { 
      console.error('Error fetching messages:', error); 
    } finally { 
      setChatLoading(false); 
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/chat/unread-count');
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) { 
      console.error('Error fetching unread count:', error); 
    }
  };

  // ============ CHAT FUNCTIONS ============
  
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeChat) return;
    
    try {
      await api.post('/chat/send', {
        receiverId: activeChat.otherUserId,
        content: newMessage,
        petId: activeChat.petId || null
      });
      setNewMessage('');
      const tempMessage = {
        id: Date.now(),
        content: newMessage,
        senderId: user.id,
        receiverId: activeChat.otherUserId,
        petId: activeChat.petId,
        isRead: false,
        sentAt: new Date().toISOString(),
        senderName: `${user.firstName} ${user.lastName}`
      };
      setMessages(prev => [...prev, tempMessage]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      fetchConversations();
    } catch (error) {
      toast.error('Failed to send message');
      console.error('Send message error:', error);
    }
  };

  const openChat = (conversation) => {
    setActiveChat(conversation);
    fetchMessages(conversation.otherUserId, conversation.petId);
  };

  const closeChat = () => { 
    setActiveChat(null); 
    setMessages([]); 
  };

  const startChatWithSeller = async (pet) => {
    if (!user) { 
      setLoginOpen(true); 
      toast.error('Please login first'); 
      return; 
    }
    try {
      const existingConv = conversations.find(
        c => c.otherUserId === pet.sellerId && c.petId === pet.id
      );
      
      if (existingConv) {
        setChatDrawerOpen(true);
        openChat(existingConv);
        return;
      }

      await api.post('/chat/send', {
        receiverId: pet.sellerId,
        content: `Hi, I'm interested in ${pet.name} (${pet.breed}, ${pet.age} months old). Can we discuss?`,
        petId: pet.id
      });
      
      setChatDrawerOpen(true);
      
      setTimeout(async () => {
        await fetchConversations();
        const newConv = conversations.find(
          c => c.otherUserId === pet.sellerId && c.petId === pet.id
        );
        if (newConv) {
          openChat(newConv);
        } else {
          setTimeout(async () => {
            await fetchConversations();
            const finalConv = conversations.find(
              c => c.otherUserId === pet.sellerId && c.petId === pet.id
            );
            if (finalConv) openChat(finalConv);
          }, 500);
        }
      }, 500);
      
      toast.success(`Chat started about ${pet.name}!`);
    } catch (error) {
      toast.error('Failed to start chat');
      console.error('Start chat error:', error);
    }
  };

  const sendAdoptionRequest = async (pet) => {
    if (!user) { 
      setLoginOpen(true); 
      toast.error('Please login first'); 
      return; 
    }
    try {
      await api.post('/chat/send', {
        receiverId: pet.sellerId,
        content: `I'd like to adopt ${pet.name}! My offer is ₹${pet.price}. Please let me know if you're interested. 🐾`,
        petId: pet.id
      });
      
      setChatDrawerOpen(true);
      
      setTimeout(async () => {
        await fetchConversations();
        const newConv = conversations.find(
          c => c.otherUserId === pet.sellerId && c.petId === pet.id
        );
        if (newConv) {
          openChat(newConv);
        }
      }, 500);
      
      toast.success(`Adoption request sent for ${pet.name}!`);
    } catch (error) {
      toast.error('Failed to send request');
      console.error('Adoption request error:', error);
    }
  };

  // ============ ADOPTION FUNCTIONS ============
  
  const handleMarkAdopted = async (petId, buyerId) => {
    try {
      await api.post(`/pets/${petId}/mark-adopted`, { buyerId, finalPrice: null });
      toast.success('Pet marked for adoption!');
      await fetchMessages(activeChat.otherUserId, activeChat.petId);
      await fetchConversations();
      await fetchMyListings();
      await fetchPets();
      setActiveChat(prev => prev ? { ...prev, petStatus: 'PendingConfirmation' } : prev);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark as adopted');
    }
  };

  const handleConfirmAdoptionFromChat = async (petId) => {
    try {
      await api.post(`/pets/${petId}/confirm-adoption`);
      toast.success('🎉 Adoption confirmed!');
      await fetchMessages(activeChat.otherUserId, activeChat.petId);
      await fetchConversations();
      await fetchMyListings();
      await fetchPets();
      await fetchMyPets();
      setActiveChat(prev => prev ? { ...prev, petStatus: 'Adopted' } : prev);
      if (user && user.role === 'Buyer') {
        setTabValue(2);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to confirm adoption');
    }
  };

  const handleRejectAdoptionFromChat = async (petId) => {
    try {
      await api.post(`/pets/${petId}/reject-adoption`);
      toast.success('Adoption rejected');
      await fetchMessages(activeChat.otherUserId, activeChat.petId);
      await fetchConversations();
      await fetchMyListings();
      await fetchPets();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject adoption');
    }
  };

  // ============ AUTH FUNCTIONS ============
  
  const handleLogin = async () => {
    try {
      const response = await api.post('/auth/login', loginData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      setUser(response.data.user);
      setLoginOpen(false);
      setLoginData({ email: '', password: '' });
      toast.success(`Welcome back, ${response.data.user.firstName}!`);
    } catch (error) { 
      toast.error(error.response?.data?.message || 'Login failed'); 
    }
  };

  const handleRegister = async () => {
    try {
      const payload = { 
        ...registerData, 
        latitude: userLocation?.latitude, 
        longitude: userLocation?.longitude 
      };
      const response = await api.post('/auth/register', payload);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      setUser(response.data.user);
      setRegisterOpen(false);
      toast.success('Registration successful!');
    } catch (error) { 
      toast.error(error.response?.data?.message || 'Registration failed'); 
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
    setAnchorEl(null);
    setChatDrawerOpen(false);
    if (connection) {
      connection.stop();
      setConnection(null);
    }
    setTabValue(0);
    toast.success('Logged out');
  };

  // ============ LOCATION FUNCTIONS ============
  
  const getCurrentLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = { latitude: position.coords.latitude, longitude: position.coords.longitude };
          setUserLocation(location);
          setSelectedLocation(location);
          setGettingLocation(false);
          if (mapRef.current) mapRef.current.setView([location.latitude, location.longitude], 15);
          if (markerRef.current) markerRef.current.setLatLng([location.latitude, location.longitude]);
          reverseGeocode(location.latitude, location.longitude);
          toast.success('Location detected!');
        },
        () => { 
          setGettingLocation(false); 
          toast.error('Could not get location.'); 
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  };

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
        reverseGeocode(lat, lng);
      });
    }
    if (!markerRef.current) {
      markerRef.current = L.marker([center.latitude, center.longitude], { draggable: true }).addTo(mapRef.current);
      markerRef.current.on('dragend', () => {
        const pos = markerRef.current.getLatLng();
        setSelectedLocation({ latitude: pos.lat, longitude: pos.lng });
        reverseGeocode(pos.lat, pos.lng);
      });
    }
    mapRef.current.setView([center.latitude, center.longitude], 15);
    setTimeout(() => mapRef.current.invalidateSize(), 100);
  };

  const updateMarker = (lat, lng) => {
    if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
    else if (mapRef.current) {
      markerRef.current = L.marker([lat, lng], { draggable: true }).addTo(mapRef.current);
      markerRef.current.on('dragend', () => {
        const pos = markerRef.current.getLatLng();
        setSelectedLocation({ latitude: pos.lat, longitude: pos.lng });
        reverseGeocode(pos.lat, pos.lng);
      });
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data && data.display_name) {
        const parts = data.display_name.split(',');
        setNewPet(prev => ({ ...prev, locationDescription: parts.slice(0, 3).join(',') }));
      }
    } catch (error) { 
      console.error('Reverse geocoding error:', error); 
    }
  };

  // ============ PET CRUD FUNCTIONS ============
  
  const handleCreatePet = async () => {
    if (!newPet.name || !newPet.breed || !newPet.age || !newPet.price) { 
      toast.error('Please fill in all required fields'); 
      return; 
    }
    if (!selectedLocation) { 
      toast.error('Please select location on map'); 
      return; 
    }
    setLoading(true);
    try {
      let imageUrls = [];
      if (imageFiles.length > 0) {
        const formData = new FormData();
        imageFiles.forEach(file => formData.append('files', file));
        const uploadResponse = await api.post('/imageupload/upload-multiple', formData, { 
          headers: { 'Content-Type': 'multipart/form-data' } 
        });
        imageUrls = uploadResponse.data.imageUrls || [];
      }
      const petData = {
        ...newPet,
        age: parseInt(newPet.age), 
        price: parseFloat(newPet.price),
        latitude: selectedLocation.latitude, 
        longitude: selectedLocation.longitude,
        lastVaccinationDate: new Date(newPet.lastVaccinationDate).toISOString(),
        nextVaccinationDate: newPet.nextVaccinationDate ? new Date(newPet.nextVaccinationDate).toISOString() : null,
        isVaccinated: vaccinations.length > 0 || newPet.isVaccinated,
        vaccinations: vaccinations.map(v => ({ 
          ...v, 
          vaccinationDate: new Date(v.vaccinationDate).toISOString(), 
          nextDueDate: v.nextDueDate ? new Date(v.nextDueDate).toISOString() : null 
        })),
        imageUrls
      };
      await api.post('/pets', petData);
      toast.success('Pet listed successfully!');
      setCreatePetOpen(false);
      resetPetForm();
      await fetchPets();
      if (user && (user.role === 'Seller' || user.role === 'Admin')) {
        await fetchMyListings();
      }
    } catch (error) { 
      toast.error(error.response?.data?.message || 'Failed to create pet'); 
    } finally {
      setLoading(false);
    }
  };

  const resetPetForm = () => {
    setNewPet({
      name: '', species: 'Dog', breed: '', age: 0, price: 0,
      description: '', lastVaccinationDate: new Date().toISOString().split('T')[0],
      nextVaccinationDate: '', isVaccinated: false, locationDescription: '', medicalHistory: ''
    });
    setVaccinations([]);
    setImageFiles([]);
    setImagePreview([]);
    setSelectedLocation(null);
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
      markerRef.current = null;
    }
  };

  const handleUpdatePet = async () => {
    if (!editPetData.name || !editPetData.breed || !editPetData.age || !editPetData.price) { 
      toast.error('Please fill in all required fields'); 
      return; 
    }
    try {
      await api.put(`/pets/${selectedPetForEdit.id}`, {
        ...editPetData,
        age: parseInt(editPetData.age), 
        price: parseFloat(editPetData.price),
        lastVaccinationDate: editPetData.lastVaccinationDate ? new Date(editPetData.lastVaccinationDate).toISOString() : new Date().toISOString(),
        nextVaccinationDate: editPetData.nextVaccinationDate ? new Date(editPetData.nextVaccinationDate).toISOString() : null
      });
      toast.success('Listing updated successfully!');
      setEditPetOpen(false);
      await fetchMyListings();
      await fetchPets();
    } catch (error) { 
      toast.error(error.response?.data?.message || 'Failed to update listing'); 
    }
  };

  const handleDeletePet = async () => {
    try {
      await api.delete(`/pets/${selectedPetForDelete.id}`);
      toast.success('Listing deleted successfully!');
      setDeleteConfirmOpen(false);
      await fetchMyListings();
      await fetchPets();
    } catch (error) { 
      toast.error(error.response?.data?.message || 'Failed to delete listing'); 
    }
  };

  const handleRenamePet = async () => {
    if (!newPetName.trim()) { 
      toast.error('Please enter a name'); 
      return; 
    }
    try {
      await api.put(`/pets/${selectedPetForRename.id}/rename`, JSON.stringify(newPetName), { 
        headers: { 'Content-Type': 'application/json' } 
      });
      toast.success('Pet renamed successfully!');
      setRenameOpen(false);
      setNewPetName('');
      await fetchMyPets();
    } catch (error) { 
      toast.error('Failed to rename pet'); 
    }
  };

  const handleAddVaccination = async () => {
    if (!newVaccination.vaccineName || !newVaccination.vaccinationDate) {
      toast.error('Please fill vaccine name and date');
      return;
    }
    try {
      await api.post(`/pets/${selectedPetForVaccination.id}/add-vaccination`, {
        vaccineName: newVaccination.vaccineName,
        vaccinationDate: new Date(newVaccination.vaccinationDate).toISOString(),
        nextDueDate: newVaccination.nextDueDate ? new Date(newVaccination.nextDueDate).toISOString() : null,
        veterinarianName: newVaccination.veterinarianName || null,
        clinicName: newVaccination.clinicName || null,
        notes: newVaccination.notes || null
      });
      toast.success('Vaccination added successfully!');
      setAddVaccinationOpen(false);
      setNewVaccination({ 
        vaccineName: '', 
        vaccinationDate: new Date().toISOString().split('T')[0], 
        nextDueDate: '', 
        veterinarianName: '', 
        clinicName: '', 
        notes: '' 
      });
      await fetchMyPets();
    } catch (error) { 
      toast.error('Failed to add vaccination'); 
    }
  };

  const showVaccinationHistory = (pet) => {
    setSelectedPetForVaccination(pet);
    setSelectedPetVaccinations(pet.vaccinations || []);
    setVaccinationHistoryOpen(true);
  };

  const handleEditPet = (pet) => {
    setSelectedPetForEdit(pet);
    setEditPetData({
      name: pet.name, 
      species: pet.species, 
      breed: pet.breed, 
      age: pet.age, 
      price: pet.price,
      description: pet.description || '', 
      locationDescription: pet.locationDescription || '',
      medicalHistory: pet.medicalHistory || '', 
      isVaccinated: pet.isVaccinated || false,
      lastVaccinationDate: pet.lastVaccinationDate ? new Date(pet.lastVaccinationDate).toISOString().split('T')[0] : '',
      nextVaccinationDate: pet.nextVaccinationDate ? new Date(pet.nextVaccinationDate).toISOString().split('T')[0] : ''
    });
    setEditPetOpen(true);
  };

  const handleDeletePetClick = (pet) => { 
    setSelectedPetForDelete(pet); 
    setDeleteConfirmOpen(true); 
  };

  // ============ UTILITY FUNCTIONS ============
  
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    if (imageUrl.startsWith('/uploads/')) return `http://localhost:5102${imageUrl}`;
    if (imageUrl.startsWith('uploads/')) return `http://localhost:5102/${imageUrl}`;
    return `http://localhost:5102${imageUrl}`;
  };

  const handleImageSelect = (files) => {
    const fileArray = Array.from(files).slice(0, 5);
    setImageFiles(fileArray);
    setImagePreview(fileArray.map(file => URL.createObjectURL(file)));
  };

  const getServiceIcon = (type) => {
    const icons = {
      'Veterinary': '🏥',
      'Pharmacy': '💊',
      'PetCare': '✂️',
      'Pet Store': '🐾',
      'Grooming': '✂️'
    };
    return icons[type] || '🐾';
  };

  const filteredPets = pets.filter(pet => {
    const matchesSearch = !searchTerm || 
      pet.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      pet.breed?.toLowerCase().includes(searchTerm.toLowerCase());
    let matchesSpecies = true;
    if (species && species !== '') {
      if (species === 'Other') matchesSpecies = !['Dog', 'Cat', 'Bird', 'Rabbit'].includes(pet.species);
      else matchesSpecies = pet.species === species;
    }
    return matchesSearch && matchesSpecies;
  });

  // ============ RENDER ============
  
  return (
    <Box sx={{ 
      flexGrow: 1, 
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 0% 0%, rgba(99,102,241,0.08) 0%, transparent 50%), radial-gradient(ellipse at 100% 100%, rgba(168,85,247,0.08) 0%, transparent 50%), #f8fafc',
    }}>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          }
        }}
      />

      {/* ====== GLASS APP BAR WITH LOGO ====== */}
      <GlassAppBar position="sticky">
        <Toolbar sx={{ maxWidth: '1200px', mx: 'auto', width: '100%', px: { xs: 2, sm: 3 }, py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Logo Image */}
            <img 
              src="/logo.png" 
              alt="PetMarket"
              srcSet="/logo@2x.png 2x"
              style={{ 
                height: { xs: '32px', sm: '38px', md: '42px' },
                width: 'auto',
                maxWidth: { xs: '140px', sm: '180px', md: '200px' },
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
          </Box>
          
          <Box sx={{ flexGrow: 1 }} />
          
          <Tabs 
            value={tabValue} 
            onChange={(e, v) => {
              const maxTab = user ? (user.role === 'Buyer' ? 2 : 2) : 1;
              if (v <= maxTab) {
                setTabValue(v);
              }
            }} 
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
                    onClick={() => setCreatePetOpen(true)}
                    size="small"
                  >
                    Sell Pet
                  </GlassButton>
                )}
                <IconButton 
                  onClick={() => { setChatDrawerOpen(true); fetchConversations(); }} 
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
                  <MenuItem onClick={handleLogout} sx={{ color: '#ef4444' }}>
                    <LogoutIcon sx={{ mr: 1, fontSize: 18 }} /> Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button 
                  onClick={() => setLoginOpen(true)} 
                  sx={{ 
                    color: '#64748b', 
                    fontWeight: 500, 
                    textTransform: 'none',
                    '&:hover': { background: 'rgba(99,102,241,0.08)' },
                  }}
                >
                  Login
                </Button>
                <GlassButton onClick={() => setRegisterOpen(true)}>
                  Register
                </GlassButton>
              </>
            )}
          </Box>
        </Toolbar>
      </GlassAppBar>

      {/* ====== CHAT DRAWER ====== */}
      <Drawer 
        anchor="right" 
        open={chatDrawerOpen} 
        onClose={() => setChatDrawerOpen(false)}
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
          {/* Chat Header */}
          <Box sx={{ 
            p: 2.5, 
            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
          }}>
            {activeChat ? (
              <>
                <IconButton color="inherit" onClick={closeChat} size="small">
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="h6" sx={{ flexGrow: 1, ml: 1, fontWeight: 500 }}>
                  {activeChat.petName ? `🐾 ${activeChat.petName}` : 'Chat'}
                </Typography>
              </>
            ) : (
              <Typography variant="h6" sx={{ fontWeight: 500 }}>Messages</Typography>
            )}
            <IconButton color="inherit" onClick={() => setChatDrawerOpen(false)} size="small">
              <CloseIcon />
            </IconButton>
          </Box>

          {!activeChat ? (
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
                      onClick={() => openChat(conv)}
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

              {activeChat.petId && (
                <Box sx={{ p: 2, bgcolor: 'rgba(251,191,36,0.08)', borderBottom: '1px solid rgba(251,191,36,0.15)' }}>
                  {(user?.role === 'Seller' || user?.role === 'Admin') && (
                    <>
                      {(!activeChat.petStatus || activeChat.petStatus === 'Available') && (
                        <>
                          <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', fontWeight: 500, mb: 1, color: '#92400e' }}>
                            {activeChat.otherUserName} is interested in {activeChat.petName}
                          </Typography>
                          <GlassButton 
                            fullWidth 
                            size="small" 
                            startIcon={<CheckCircleIcon />}
                            onClick={() => handleMarkAdopted(activeChat.petId, activeChat.otherUserId)}
                          >
                            Mark as Adopted
                          </GlassButton>
                        </>
                      )}
                      {activeChat.petStatus === 'PendingConfirmation' && (
                        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: '#92400e' }}>
                          ⏳ Waiting for buyer to confirm adoption...
                        </Typography>
                      )}
                      {activeChat.petStatus === 'Adopted' && (
                        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: '#065f46' }}>
                          ✅ {activeChat.petName} has been adopted!
                        </Typography>
                      )}
                    </>
                  )}
                  {user?.role === 'Buyer' && (
                    <>
                      {activeChat.petStatus === 'PendingConfirmation' && (
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Typography variant="caption" sx={{ fontWeight: 500, width: '100%', textAlign: 'center', color: '#92400e' }}>
                            🎉 {activeChat.otherUserName} accepted your request!
                          </Typography>
                          <GlassButton size="small" startIcon={<CheckCircleIcon />} onClick={() => handleConfirmAdoptionFromChat(activeChat.petId)}>
                            Confirm
                          </GlassButton>
                          <Button size="small" color="error" variant="outlined" startIcon={<CancelIcon />} onClick={() => handleRejectAdoptionFromChat(activeChat.petId)}>
                            Reject
                          </Button>
                        </Box>
                      )}
                      {activeChat.petStatus === 'Adopted' && (
                        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: '#065f46' }}>
                          ✅ You have adopted {activeChat.petName}! 🎉
                        </Typography>
                      )}
                      {(!activeChat.petStatus || activeChat.petStatus === 'Available') && (
                        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: '#64748b' }}>
                          💬 Waiting for seller to respond...
                        </Typography>
                      )}
                    </>
                  )}
                </Box>
              )}

              <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2, bgcolor: 'rgba(0,0,0,0.02)' }}>
                {chatLoading ? (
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
                        handleSendMessage();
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
                    onClick={handleSendMessage} 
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

      {/* ====== MAIN CONTENT ====== */}
      <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
        
        {/* ====== HOME TAB ====== */}
        {tabValue === 0 && (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2, flexWrap: 'wrap' }}>
              <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b', letterSpacing: '-0.5px' }}>
                Available Pets
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              {user && (user.role === 'Seller' || user.role === 'Admin') && (
                <GlassButton startIcon={<AddIcon />} onClick={() => setCreatePetOpen(true)}>
                  Sell Pet
                </GlassButton>
              )}
              <TextField 
                size="small" 
                placeholder="Search pets..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#94a3b8' }} /></InputAdornment>,
                  }
                }}
                sx={{ 
                  width: 200,
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: 30,
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }
                }}
              />
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel sx={{ color: '#64748b' }}>Species</InputLabel>
                <Select 
                  value={species} 
                  onChange={(e) => setSpecies(e.target.value)} 
                  label="Species" 
                  sx={{ 
                    borderRadius: 30, 
                    background: 'rgba(255,255,255,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <MenuItem value="">All Species</MenuItem>
                  <MenuItem value="Dog">🐕 Dogs</MenuItem>
                  <MenuItem value="Cat">🐈 Cats</MenuItem>
                  <MenuItem value="Bird">🐦 Birds</MenuItem>
                  <MenuItem value="Rabbit">🐰 Rabbits</MenuItem>
                  <MenuItem value="Other">🐾 Other</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1, 
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
                px: 2, 
                py: 1, 
                borderRadius: 30,
              }}>
                <Typography variant="body2" sx={{ color: '#64748b' }}>Radius: {radius} km</Typography>
                <Slider value={radius} onChange={(e, v) => setRadius(v)} min={5} max={100} sx={{ width: 150 }} />
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                <CircularProgress sx={{ color: '#6366f1' }} />
              </Box>
            ) : filteredPets.length === 0 ? (
              <GlassPaper sx={{ p: 8, textAlign: 'center' }}>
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
                <Typography variant="h6" color="textSecondary">No pets found in your area</Typography>
              </GlassPaper>
            ) : (
              <Grid container spacing={3}>
                {filteredPets.map((pet) => (
                  <Grid 
                    key={pet.id}
                    sx={{ 
                      gridColumn: { xs: 'span 12', sm: 'span 6', lg: 'span 4' }
                    }}
                  >
                    <GlassCard sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                      {pet.images && pet.images.length > 0 ? (
                        <Box sx={{ position: 'relative' }}>
                          <CardMedia 
                            component="img" 
                            height="220" 
                            image={getImageUrl(pet.images[0])} 
                            alt={pet.name}
                            onError={(e) => { 
                              e.target.onerror = null; 
                              e.target.src = 'https://via.placeholder.com/400x220?text=Pet'; 
                            }} 
                          />
                          <GlassChip 
                            label={pet.status} 
                            size="small"
                            sx={{ 
                              position: 'absolute', 
                              top: 16, 
                              right: 16,
                              backgroundColor: pet.status === 'Available' ? 'rgba(34,197,94,0.85)' : 'rgba(234,179,8,0.85)',
                              backdropFilter: 'blur(10px)',
                              color: 'white',
                              fontWeight: 600,
                              border: '1px solid rgba(255,255,255,0.2)',
                            }}
                          />
                        </Box>
                      ) : (
                        <Box sx={{ height: 220, bgcolor: 'rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <PetsIcon sx={{ fontSize: 60, color: '#94a3b8' }} />
                        </Box>
                      )}
                      <CardContent sx={{ flexGrow: 1, p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>{pet.name}</Typography>
                          <GlassChip label={`₹${pet.price}`} size="small" sx={{ fontWeight: 600, color: '#6366f1' }} />
                        </Box>
                        <Typography color="textSecondary" gutterBottom sx={{ fontSize: '0.875rem' }}>
                          {pet.species} • {pet.breed} • {pet.age} months old
                        </Typography>
                        {pet.isVaccinated && (
                          <Chip 
                            icon={<VaccinesIcon sx={{ fontSize: 14 }} />} 
                            label="Vaccinated" 
                            size="small" 
                            sx={{ 
                              mr: 1, 
                              mt: 1,
                              background: 'rgba(34,197,94,0.15)',
                              color: '#065f46',
                              fontWeight: 500,
                              border: '1px solid rgba(34,197,94,0.2)',
                            }} 
                          />
                        )}
                        {pet.distanceKm > 0 && (
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <LocationOnIcon sx={{ fontSize: 16, mr: 0.5, color: '#94a3b8' }} />
                            <Typography variant="body2" color="textSecondary">{pet.distanceKm.toFixed(1)} km away</Typography>
                          </Box>
                        )}
                        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>Seller: {pet.sellerName}</Typography>
                      </CardContent>
                      <CardActions sx={{ flexDirection: 'column', gap: 1, p: 3, pt: 0 }}>
                        <GlassButton 
                          fullWidth 
                          size="small" 
                          startIcon={<ChatIcon />} 
                          onClick={() => startChatWithSeller(pet)}
                          sx={{ py: 1.5 }}
                        >
                          Chat about {pet.name}
                        </GlassButton>
                        <Button 
                          fullWidth 
                          variant="outlined" 
                          startIcon={<FavoriteIcon />}
                          onClick={() => sendAdoptionRequest(pet)}
                          sx={{ 
                            py: 1.5,
                            borderRadius: '12px',
                            borderColor: 'rgba(99,102,241,0.3)',
                            color: '#6366f1',
                            textTransform: 'none',
                            fontWeight: 500,
                            background: 'rgba(255,255,255,0.05)',
                            backdropFilter: 'blur(10px)',
                            '&:hover': { 
                              borderColor: '#6366f1', 
                              background: 'rgba(99,102,241,0.08)',
                            }
                          }}
                        >
                          Request Adoption
                        </Button>
                      </CardActions>
                    </GlassCard>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* ====== SERVICES TAB ====== */}
        {tabValue === 1 && (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b', letterSpacing: '-0.5px' }}>
                Nearby Pet Services
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              
              {/* Modern Toggle Switch */}
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1.5,
                background: 'rgba(255,255,255,0.4)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '40px',
                padding: '4px',
                boxShadow: '0 2px 20px rgba(0,0,0,0.04)',
              }}>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1,
                  px: 1.5,
                  py: 0.5,
                  borderRadius: '30px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: servicesView === 'list' ? 'rgba(99,102,241,0.12)' : 'transparent',
                  '&:hover': {
                    background: 'rgba(99,102,241,0.08)',
                  }
                }}
                onClick={() => setServicesView('list')}
                >
                  <ViewListIcon sx={{ 
                    fontSize: 20, 
                    color: servicesView === 'list' ? '#6366f1' : '#94a3b8',
                    transition: 'all 0.3s ease',
                  }} />
                  <Typography variant="body2" sx={{ 
                    fontWeight: servicesView === 'list' ? 600 : 400,
                    color: servicesView === 'list' ? '#6366f1' : '#94a3b8',
                    transition: 'all 0.3s ease',
                    fontSize: '0.8rem',
                  }}>
                    List
                  </Typography>
                </Box>

                {/* Toggle Switch */}
                <Box
                  onClick={() => setServicesView(servicesView === 'list' ? 'map' : 'list')}
                  sx={{
                    width: 48,
                    height: 28,
                    borderRadius: 14,
                    background: servicesView === 'map' 
                      ? 'linear-gradient(135deg, #6366f1, #4f46e5)' 
                      : 'rgba(148, 163, 184, 0.3)',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    boxShadow: servicesView === 'map' 
                      ? '0 0 20px rgba(99,102,241,0.3)' 
                      : 'inset 0 2px 4px rgba(0,0,0,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    }
                  }}
                >
                  <Box
                    sx={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: 'white',
                      position: 'absolute',
                      top: '50%',
                      transform: servicesView === 'map' 
                        ? 'translate(24px, -50%)' 
                        : 'translate(2px, -50%)',
                      transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}
                  />
                  {servicesView === 'map' && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -2,
                        left: -2,
                        right: -2,
                        bottom: -2,
                        borderRadius: 16,
                        background: 'radial-gradient(circle, rgba(99,102,241,0.2), transparent 70%)',
                        zIndex: -1,
                        animation: 'pulse 2s infinite',
                      }}
                    />
                  )}
                </Box>

                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1,
                  px: 1.5,
                  py: 0.5,
                  borderRadius: '30px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: servicesView === 'map' ? 'rgba(99,102,241,0.12)' : 'transparent',
                  '&:hover': {
                    background: 'rgba(99,102,241,0.08)',
                  }
                }}
                onClick={() => setServicesView('map')}
                >
                  <MapIcon sx={{ 
                    fontSize: 20, 
                    color: servicesView === 'map' ? '#6366f1' : '#94a3b8',
                    transition: 'all 0.3s ease',
                  }} />
                  <Typography variant="body2" sx={{ 
                    fontWeight: servicesView === 'map' ? 600 : 400,
                    color: servicesView === 'map' ? '#6366f1' : '#94a3b8',
                    transition: 'all 0.3s ease',
                    fontSize: '0.8rem',
                  }}>
                    Map
                  </Typography>
                </Box>
              </Box>
              
              <Box sx={{ 
                display: 'flex', 
                gap: 0.5, 
                background: 'rgba(255,255,255,0.4)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.15)',
                p: 0.5, 
                borderRadius: 30,
              }}>
                <ToggleButtonGroup 
                  value={serviceType} 
                  exclusive 
                  onChange={(e, v) => setServiceType(v || 'all')} 
                  size="small"
                >
                  <ToggleButton value="all" sx={{ borderRadius: '30px !important', textTransform: 'none', px: 3 }}>All</ToggleButton>
                  <ToggleButton value="veterinary" sx={{ borderRadius: '30px !important', textTransform: 'none', px: 3 }}>Vets</ToggleButton>
                  <ToggleButton value="pet-care" sx={{ borderRadius: '30px !important', textTransform: 'none', px: 3 }}>Pet Care</ToggleButton>
                  <ToggleButton value="pharmacy" sx={{ borderRadius: '30px !important', textTransform: 'none', px: 3 }}>Pharmacies</ToggleButton>
                </ToggleButtonGroup>
              </Box>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1, 
                background: 'rgba(255,255,255,0.4)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.15)',
                px: 2, 
                py: 1, 
                borderRadius: 30,
              }}>
                <Typography variant="body2" sx={{ color: '#64748b' }}>Radius: {radius} km</Typography>
                <Slider value={radius} onChange={(e, v) => setRadius(v)} min={2} max={50} sx={{ width: 150 }} />
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                <CircularProgress sx={{ color: '#6366f1' }} />
              </Box>
            ) : services.length === 0 ? (
              <GlassPaper sx={{ p: 8, textAlign: 'center' }}>
                <Typography variant="h6" color="textSecondary">No services found in your area</Typography>
              </GlassPaper>
            ) : (
              <>
                {servicesView === 'map' && (
                  <ServiceMap services={services} userLocation={userLocation} />
                )}

                {servicesView === 'list' && (
                  <GlassPaper>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 0 }}>
                      {services.map((service, index) => (
                        <GlassListItem
                          key={index}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: 'auto 1fr auto' },
                            gap: { xs: 2, sm: 3 },
                            alignItems: 'center',
                            p: 3,
                            borderBottom: index < services.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                          }}
                          onClick={() => toast.info(`Viewing ${service.name}`)}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar 
                              sx={{ 
                                background: 'rgba(99,102,241,0.12)',
                                width: 48, 
                                height: 48,
                                borderRadius: '12px',
                                flexShrink: 0,
                              }}
                            >
                              <Typography variant="h5">{getServiceIcon(service.serviceType)}</Typography>
                            </Avatar>
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>
                                {service.name}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <GlassChip 
                                  label={service.category || service.serviceType} 
                                  size="small" 
                                  sx={{ 
                                    fontWeight: 500,
                                    fontSize: '0.7rem',
                                    height: 24,
                                  }} 
                                />
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <LocationOnIcon sx={{ fontSize: 14, color: '#94a3b8' }} />
                                  <Typography variant="caption" color="textSecondary">
                                    {service.distanceKm} km
                                  </Typography>
                                </Box>
                              </Box>
                            </Box>
                          </Box>

                          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                            <Typography variant="body2" color="textSecondary" sx={{ 
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '280px',
                            }}>
                              {service.address || 'Address not available'}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<LocationOnIcon />}
                              sx={{
                                borderRadius: '30px',
                                textTransform: 'none',
                                borderColor: 'rgba(99,102,241,0.3)',
                                color: '#6366f1',
                                fontWeight: 500,
                                '&:hover': {
                                  borderColor: '#6366f1',
                                  background: 'rgba(99,102,241,0.08)',
                                },
                                display: { xs: 'none', sm: 'flex' },
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (service.latitude && service.longitude) {
                                  window.open(`https://www.google.com/maps?q=${service.latitude},${service.longitude}`, '_blank');
                                } else {
                                  toast.info('Location not available');
                                }
                              }}
                            >
                              Directions
                            </Button>
                            <GlassButton
                              size="small"
                              sx={{ 
                                borderRadius: '30px',
                                px: 2,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                toast.success(`Contacting ${service.name}...`);
                              }}
                            >
                              Contact
                            </GlassButton>
                          </Box>
                        </GlassListItem>
                      ))}
                    </Box>
                  </GlassPaper>
                )}
              </>
            )}
          </Box>
        )}

        {/* ====== MY PETS TAB ====== */}
        {tabValue === 2 && user && user.role === 'Buyer' && (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b', letterSpacing: '-0.5px' }}>
                My Pets
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              <Button 
                onClick={fetchMyPets} 
                sx={{ 
                  textTransform: 'none', 
                  color: '#6366f1',
                  fontWeight: 500,
                  '&:hover': { background: 'rgba(99,102,241,0.08)' },
                }}
              >
                Refresh
              </Button>
            </Box>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                <CircularProgress sx={{ color: '#6366f1' }} />
              </Box>
            ) : myPets.length === 0 ? (
              <GlassPaper sx={{ p: 8, textAlign: 'center' }}>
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
                <Typography variant="h6" color="textSecondary" sx={{ mb: 2 }}>You haven't adopted any pets yet</Typography>
                <GlassButton onClick={() => setTabValue(0)}>Browse Pets</GlassButton>
              </GlassPaper>
            ) : (
              <Grid container spacing={3}>
                {myPets.map((pet) => (
                  <Grid 
                    key={pet.id}
                    sx={{ 
                      gridColumn: { xs: 'span 12', sm: 'span 6', lg: 'span 4' }
                    }}
                  >
                    <GlassCard sx={{ overflow: 'hidden' }}>
                      {pet.images && pet.images.length > 0 ? (
                        <CardMedia 
                          component="img" 
                          height="180" 
                          image={getImageUrl(pet.images[0])} 
                          alt={pet.name}
                          onError={(e) => { 
                            e.target.onerror = null; 
                            e.target.src = 'https://via.placeholder.com/400x180?text=Pet'; 
                          }} 
                        />
                      ) : (
                        <Box sx={{ height: 180, bgcolor: 'rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <PetsIcon sx={{ fontSize: 50, color: '#94a3b8' }} />
                        </Box>
                      )}
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>{pet.name}</Typography>
                        <Typography color="textSecondary">{pet.species} • {pet.breed} • {pet.age} months</Typography>
                        <Chip 
                          label="✓ Adopted" 
                          size="small" 
                          sx={{ 
                            mt: 1,
                            background: 'rgba(34,197,94,0.15)',
                            color: '#065f46',
                            fontWeight: 500,
                            border: '1px solid rgba(34,197,94,0.2)',
                          }} 
                        />
                        {pet.sellerName && (
                          <Typography variant="caption" display="block" sx={{ mt: 1, color: '#64748b' }}>From: {pet.sellerName}</Typography>
                        )}
                        {pet.lastVaccinationDate && (
                          <Box sx={{ 
                            mt: 2, 
                            p: 2, 
                            background: 'rgba(239,68,68,0.06)',
                            borderRadius: '12px',
                            border: '1px solid rgba(239,68,68,0.1)',
                          }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: '#dc2626' }}>💉 Upcoming Vaccination</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Due: {new Date(pet.lastVaccinationDate).toLocaleDateString()}</Typography>
                          </Box>
                        )}
                      </CardContent>
                      <CardActions sx={{ flexDirection: 'column', gap: 1, p: 3, pt: 0 }}>
                        <Button 
                          fullWidth 
                          size="small" 
                          startIcon={<VaccinesIcon />} 
                          variant="outlined"
                          onClick={() => { 
                            setSelectedPetForVaccination(pet); 
                            setAddVaccinationOpen(true); 
                          }}
                          sx={{ 
                            borderRadius: '12px', 
                            textTransform: 'none',
                            borderColor: 'rgba(99,102,241,0.3)',
                            color: '#6366f1',
                            '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
                          }}
                        >
                          Add Vaccination
                        </Button>
                        <Button 
                          fullWidth 
                          size="small" 
                          startIcon={<HistoryIcon />} 
                          variant="outlined"
                          onClick={() => showVaccinationHistory(pet)}
                          sx={{ 
                            borderRadius: '12px', 
                            textTransform: 'none',
                            borderColor: 'rgba(99,102,241,0.3)',
                            color: '#6366f1',
                            '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
                          }}
                        >
                          Vaccination History ({pet.vaccinations?.length || 0})
                        </Button>
                        <Button 
                          fullWidth 
                          size="small" 
                          startIcon={<EditIcon />}
                          onClick={() => { 
                            setSelectedPetForRename(pet); 
                            setNewPetName(pet.name); 
                            setRenameOpen(true); 
                          }}
                          sx={{ 
                            borderRadius: '12px', 
                            textTransform: 'none',
                            borderColor: 'rgba(99,102,241,0.3)',
                            color: '#6366f1',
                            '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
                          }}
                        >
                          Rename Pet
                        </Button>
                      </CardActions>
                    </GlassCard>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* ====== MY LISTINGS TAB ====== */}
        {tabValue === 2 && user && (user.role === 'Seller' || user.role === 'Admin') && (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b', letterSpacing: '-0.5px' }}>
                My Listings
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              <GlassButton startIcon={<AddIcon />} onClick={() => setCreatePetOpen(true)} sx={{ mr: 1 }}>
                Add Listing
              </GlassButton>
              <Button 
                onClick={fetchMyListings} 
                sx={{ 
                  textTransform: 'none', 
                  color: '#6366f1',
                  fontWeight: 500,
                  '&:hover': { background: 'rgba(99,102,241,0.08)' },
                }}
              >
                Refresh
              </Button>
            </Box>
            {myListings.length === 0 ? (
              <GlassPaper sx={{ p: 8, textAlign: 'center' }}>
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
                  <StorefrontIcon sx={{ fontSize: 40, color: '#6366f1' }} />
                </Box>
                <Typography variant="h6" color="textSecondary" sx={{ mb: 2 }}>No listings yet</Typography>
                <GlassButton onClick={() => setCreatePetOpen(true)}>Create Listing</GlassButton>
              </GlassPaper>
            ) : (
              <Grid container spacing={3}>
                {myListings.map((pet) => (
                  <Grid 
                    key={pet.id}
                    sx={{ 
                      gridColumn: { xs: 'span 12', sm: 'span 6', lg: 'span 4' }
                    }}
                  >
                    <GlassCard sx={{ overflow: 'hidden' }}>
                      {pet.images && pet.images.length > 0 ? (
                        <Box sx={{ position: 'relative' }}>
                          <CardMedia 
                            component="img" 
                            height="160" 
                            image={getImageUrl(pet.images[0])} 
                            alt={pet.name}
                            onError={(e) => { 
                              e.target.onerror = null; 
                              e.target.src = 'https://via.placeholder.com/400x160?text=Pet'; 
                            }} 
                          />
                          <GlassChip 
                            label={pet.status} 
                            size="small"
                            sx={{ 
                              position: 'absolute', 
                              top: 16, 
                              right: 16,
                              backgroundColor: pet.status === 'Available' ? 'rgba(34,197,94,0.85)' : pet.status === 'PendingConfirmation' ? 'rgba(234,179,8,0.85)' : 'rgba(99,102,241,0.85)',
                              backdropFilter: 'blur(10px)',
                              color: 'white',
                              fontWeight: 600,
                              border: '1px solid rgba(255,255,255,0.2)',
                            }}
                          />
                        </Box>
                      ) : (
                        <Box sx={{ height: 160, bgcolor: 'rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <PetsIcon sx={{ fontSize: 50, color: '#94a3b8' }} />
                        </Box>
                      )}
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>{pet.name}</Typography>
                        <Typography color="textSecondary">{pet.species} • {pet.breed}</Typography>
                        <Typography variant="h5" sx={{ color: '#6366f1', fontWeight: 600, mt: 1 }}>
                          ₹{(pet.negotiatedPrice || pet.price)}
                        </Typography>
                        {pet.buyerName && (
                          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>Buyer: {pet.buyerName}</Typography>
                        )}
                      </CardContent>
                      {(pet.status === 'Available' || pet.status === 'PendingConfirmation') && (
                        <CardActions sx={{ p: 3, pt: 0 }}>
                          {pet.status === 'Available' && (
                            <>
                              <Button 
                                size="small" 
                                startIcon={<EditIcon />} 
                                onClick={() => handleEditPet(pet)} 
                                sx={{ 
                                  borderRadius: '12px', 
                                  textTransform: 'none',
                                  borderColor: 'rgba(99,102,241,0.3)',
                                  color: '#6366f1',
                                  '&:hover': { borderColor: '#6366f1', background: 'rgba(99,102,241,0.08)' },
                                }}
                              >
                                Edit
                              </Button>
                              <Button 
                                size="small" 
                                color="error" 
                                startIcon={<DeleteIcon />} 
                                onClick={() => handleDeletePetClick(pet)} 
                                sx={{ 
                                  borderRadius: '12px', 
                                  textTransform: 'none',
                                }}
                              >
                                Delete
                              </Button>
                            </>
                          )}
                        </CardActions>
                      )}
                    </GlassCard>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}
      </Container>

      {/* ====== DIALOGS ====== */}

      {/* Login Dialog */}
      <Dialog open={loginOpen} onClose={() => setLoginOpen(false)} maxWidth="xs" fullWidth>
        <GlassPaper sx={{ p: 3 }}>
          <DialogTitle sx={{ fontWeight: 600, color: '#1e293b', px: 0 }}>Welcome Back</DialogTitle>
          <DialogContent sx={{ px: 0 }}>
            <TextField 
              fullWidth 
              label="Email" 
              type="email" 
              value={loginData.email}
              onChange={(e) => setLoginData({...loginData, email: e.target.value})} 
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
              value={loginData.password}
              onChange={(e) => setLoginData({...loginData, password: e.target.value})} 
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
            <Button onClick={() => setLoginOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
            <GlassButton onClick={handleLogin}>Login</GlassButton>
          </DialogActions>
        </GlassPaper>
      </Dialog>

      {/* Register Dialog */}
      <Dialog open={registerOpen} onClose={() => setRegisterOpen(false)} maxWidth="sm" fullWidth>
        <GlassPaper sx={{ p: 3 }}>
          <DialogTitle sx={{ fontWeight: 600, color: '#1e293b', px: 0 }}>Create Account</DialogTitle>
          <DialogContent sx={{ px: 0 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  label="First Name" 
                  value={registerData.firstName}
                  onChange={(e) => setRegisterData({...registerData, firstName: e.target.value})} 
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
                  value={registerData.lastName}
                  onChange={(e) => setRegisterData({...registerData, lastName: e.target.value})} 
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
                  value={registerData.email}
                  onChange={(e) => setRegisterData({...registerData, email: e.target.value})} 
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
                  value={registerData.password}
                  onChange={(e) => setRegisterData({...registerData, password: e.target.value})} 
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
                  value={registerData.phoneNumber}
                  onChange={(e) => setRegisterData({...registerData, phoneNumber: e.target.value})} 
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
                    value={registerData.role}
                    onChange={(e) => setRegisterData({...registerData, role: e.target.value})}
                  >
                    <FormControlLabel value="Buyer" control={<Radio />} label="Buyer" />
                    <FormControlLabel value="Seller" control={<Radio />} label="Seller" />
                  </RadioGroup>
                </FormControl>
              </Grid>
              {registerData.role === 'Seller' && (
                <Grid item xs={12}>
                  <TextField 
                    fullWidth 
                    label="Shop Name" 
                    value={registerData.shopName}
                    onChange={(e) => setRegisterData({...registerData, shopName: e.target.value})} 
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
            <Button onClick={() => setRegisterOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
            <GlassButton onClick={handleRegister}>Register</GlassButton>
          </DialogActions>
        </GlassPaper>
      </Dialog>

      {/* Create Pet Dialog */}
      <Dialog open={createPetOpen} onClose={() => setCreatePetOpen(false)} maxWidth="md" fullWidth>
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
            <Button onClick={() => setCreatePetOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
            <GlassButton onClick={handleCreatePet}>List Pet</GlassButton>
          </DialogActions>
        </GlassPaper>
      </Dialog>

      {/* Edit Pet Dialog */}
      <Dialog open={editPetOpen} onClose={() => setEditPetOpen(false)} maxWidth="sm" fullWidth>
        <GlassPaper sx={{ p: 3 }}>
          <DialogTitle sx={{ fontWeight: 600, color: '#1e293b', px: 0 }}>Edit Pet Listing</DialogTitle>
          <DialogContent sx={{ px: 0 }}>
            <TextField 
              fullWidth 
              label="Name" 
              value={editPetData.name}
              onChange={(e) => setEditPetData({...editPetData, name: e.target.value})} 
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
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel sx={{ color: '#64748b' }}>Species</InputLabel>
              <Select 
                value={editPetData.species} 
                onChange={(e) => setEditPetData({...editPetData, species: e.target.value})} 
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
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>
            <TextField 
              fullWidth 
              label="Breed" 
              value={editPetData.breed}
              onChange={(e) => setEditPetData({...editPetData, breed: e.target.value})} 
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
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField 
                  fullWidth 
                  label="Age (months)" 
                  type="number" 
                  value={editPetData.age}
                  onChange={(e) => setEditPetData({...editPetData, age: e.target.value})} 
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
              <Grid item xs={6}>
                <TextField 
                  fullWidth 
                  label="Price (₹)" 
                  type="number" 
                  value={editPetData.price}
                  onChange={(e) => setEditPetData({...editPetData, price: e.target.value})} 
                  sx={{ 
                    mt: 2,
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.6)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                    }
                  }}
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
              value={editPetData.description}
              onChange={(e) => setEditPetData({...editPetData, description: e.target.value})} 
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
            <Button onClick={() => setEditPetOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
            <GlassButton onClick={handleUpdatePet}>Update</GlassButton>
          </DialogActions>
        </GlassPaper>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <GlassPaper sx={{ p: 3 }}>
          <DialogTitle sx={{ fontWeight: 600, color: '#1e293b' }}>Delete Listing</DialogTitle>
          <DialogContent sx={{ px: 0 }}>
            <Typography>
              Are you sure you want to delete "{selectedPetForDelete?.name}"? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 0, pb: 0 }}>
            <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
            <Button onClick={handleDeletePet} color="error" variant="contained" sx={{ textTransform: 'none', borderRadius: '12px' }}>Delete</Button>
          </DialogActions>
        </GlassPaper>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog open={renameOpen} onClose={() => setRenameOpen(false)}>
        <GlassPaper sx={{ p: 3 }}>
          <DialogTitle sx={{ fontWeight: 600, color: '#1e293b' }}>Rename Pet</DialogTitle>
          <DialogContent sx={{ px: 0 }}>
            <TextField 
              fullWidth 
              label="New Name" 
              value={newPetName}
              onChange={(e) => setNewPetName(e.target.value)} 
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
          </DialogContent>
          <DialogActions sx={{ px: 0, pb: 0 }}>
            <Button onClick={() => setRenameOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
            <GlassButton onClick={handleRenamePet}>Rename</GlassButton>
          </DialogActions>
        </GlassPaper>
      </Dialog>

      {/* Add Vaccination Dialog */}
      <Dialog open={addVaccinationOpen} onClose={() => setAddVaccinationOpen(false)}>
        <GlassPaper sx={{ p: 3 }}>
          <DialogTitle sx={{ fontWeight: 600, color: '#1e293b' }}>Add Vaccination Record</DialogTitle>
          <DialogContent sx={{ px: 0 }}>
            <TextField 
              fullWidth 
              label="Vaccine Name" 
              value={newVaccination.vaccineName}
              onChange={(e) => setNewVaccination({...newVaccination, vaccineName: e.target.value})} 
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
            <TextField 
              fullWidth 
              label="Vaccination Date" 
              type="date" 
              value={newVaccination.vaccinationDate}
              onChange={(e) => setNewVaccination({...newVaccination, vaccinationDate: e.target.value})} 
              sx={{ 
                mt: 2,
                '& .MuiOutlinedInput-root': { 
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.6)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }
              }}
              slotProps={{
                inputLabel: { shrink: true }
              }}
              required 
            />
            <TextField 
              fullWidth 
              label="Next Due Date" 
              type="date" 
              value={newVaccination.nextDueDate}
              onChange={(e) => setNewVaccination({...newVaccination, nextDueDate: e.target.value})} 
              sx={{ 
                mt: 2,
                '& .MuiOutlinedInput-root': { 
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.6)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }
              }}
              slotProps={{
                inputLabel: { shrink: true }
              }}
            />
            <TextField 
              fullWidth 
              label="Veterinarian Name" 
              value={newVaccination.veterinarianName}
              onChange={(e) => setNewVaccination({...newVaccination, veterinarianName: e.target.value})} 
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
            <TextField 
              fullWidth 
              label="Clinic Name" 
              value={newVaccination.clinicName}
              onChange={(e) => setNewVaccination({...newVaccination, clinicName: e.target.value})} 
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
            <TextField 
              fullWidth 
              label="Notes" 
              multiline 
              rows={2} 
              value={newVaccination.notes}
              onChange={(e) => setNewVaccination({...newVaccination, notes: e.target.value})} 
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
            <Button onClick={() => setAddVaccinationOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Cancel</Button>
            <GlassButton onClick={handleAddVaccination}>Add Vaccination</GlassButton>
          </DialogActions>
        </GlassPaper>
      </Dialog>

      {/* Vaccination History Dialog */}
      <Dialog open={vaccinationHistoryOpen} onClose={() => setVaccinationHistoryOpen(false)} maxWidth="sm" fullWidth>
        <GlassPaper sx={{ p: 3 }}>
          <DialogTitle sx={{ fontWeight: 600, color: '#1e293b' }}>
            Vaccination History - {selectedPetForVaccination?.name}
          </DialogTitle>
          <DialogContent sx={{ px: 0 }}>
            {selectedPetVaccinations.length === 0 ? (
              <Typography color="textSecondary" sx={{ mt: 2 }}>No vaccination records found</Typography>
            ) : (
              <Box sx={{ mt: 2 }}>
                {selectedPetVaccinations.map((v, i) => (
                  <GlassPaper key={i} sx={{ p: 2, mb: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1e293b' }}>💉 {v.vaccineName}</Typography>
                    <Typography variant="body2">Date: {new Date(v.vaccinationDate).toLocaleDateString()}</Typography>
                    {v.nextDueDate && (
                      <Typography variant="body2">Next Due: {new Date(v.nextDueDate).toLocaleDateString()}</Typography>
                    )}
                    {v.veterinarianName && (
                      <Typography variant="body2">Vet: {v.veterinarianName}</Typography>
                    )}
                    {v.clinicName && (
                      <Typography variant="body2">Clinic: {v.clinicName}</Typography>
                    )}
                    {v.notes && (
                      <Typography variant="body2" color="textSecondary">Notes: {v.notes}</Typography>
                    )}
                  </GlassPaper>
                ))}
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 0, pb: 0 }}>
            <Button onClick={() => setVaccinationHistoryOpen(false)} sx={{ textTransform: 'none', color: '#64748b' }}>Close</Button>
          </DialogActions>
        </GlassPaper>
      </Dialog>
    </Box>
  );
}

export default App;