import { Chip } from '@mui/material';
import { styled } from '@mui/material/styles';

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

export default GlassChip;