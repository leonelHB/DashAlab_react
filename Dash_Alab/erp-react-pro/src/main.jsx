import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css'; 

import { ThemeProvider, createTheme } from '@mui/material/styles';

// --- NUEVA DEFINICIÓN DE TEMA CON COLORES PERSONALIZADOS ---
const erpTheme = createTheme({
  palette: {
    // Azul oscuro para el Sidebar y elementos primarios
    primary: {
      main: '#1094bdff', // Sidebar Azul Oscuro
    },
    // Verde vibrante para los botones y elementos secundarios
    secondary: {
      main: '#76BC21', // Botones Verde Corporativo
    },
    background: {
      default: '#ffffff',
    },
  },
  typography: {
    fontFamily: [
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});
// --- FIN NUEVA DEFINICIÓN DE TEMA ---


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={erpTheme}>
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);