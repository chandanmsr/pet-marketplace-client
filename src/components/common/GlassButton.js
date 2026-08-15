import { Button } from '@mui/material';
import { styled } from '@mui/material/styles';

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

export default GlassButton;