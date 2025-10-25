import React from 'react';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  useTheme, 
  List,
  ListItem,
  ListItemText,
  // Ya no necesitamos importar Button, Menu, Dialog, etc.
} from '@mui/material';

import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

// Importa Iconos
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
// Ya no necesitamos CloseIcon

// --- DATOS SIMULADOS (MOCK DATA) ---
const kpiData = [
  { 
    title: 'Ingresos Mensuales', 
    value: '$85,340', 
    change: '+12%', 
    icon: <AttachMoneyIcon fontSize="large" color="success" />, 
    color: '#21db2bff' 
  },
  { 
    title: 'Órdenes Pendientes', 
    value: '142', 
    change: '-5%', 
    icon: <ShoppingCartIcon fontSize="large" color="warning" />, 
    color: '#ff9800' 
  },
  { 
    title: 'Nuevos Clientes', 
    value: '45', 
    change: '+25%', 
    icon: <PeopleIcon fontSize="large" color="info" />, 
    color: '#2196f3' 
  },
];

const salesData = [
  { name: 'Ene', Ventas: 4000, Costos: 2400 },
  { name: 'Feb', Ventas: 3000, Costos: 1398 },
  { name: 'Mar', Ventas: 2000, Costos: 980 },
  { name: 'Abr', Ventas: 2780, Costos: 3908 },
  { name: 'May', Ventas: 1890, Costos: 4800 },
  { name: 'Jun', Ventas: 2390, Costos: 3800 },
];

// Componente para las Tarjetas KPI
const KPICard = ({ title, value, change, icon, color }) => (
  <Card elevation={3} sx={{ minWidth: 275, height: '100%', borderLeft: `5px solid ${color}` }}>
    <CardContent>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" component="div">
          {value}
        </Typography>
        {icon}
      </Box>
      <Typography color="text.secondary" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: change.startsWith('+') ? '#4caf50' : '#f44336' }}>
        {change} respecto al mes pasado
      </Typography>
    </CardContent>
  </Card>
);


const Dashboard = () => {
  // Ya no necesitamos la lógica de los menús ni modales (useState)
  const theme = useTheme();

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard - Alab
      </Typography>

      {/* 1. Tarjetas de Indicadores Clave (KPIs) */}
      {/* SE ELIMINÓ LA SECCIÓN DE BOTONES DE FILTRO/DESGLOSE */}
      <Grid container spacing={3} mb={4}>
        {kpiData.map((kpi) => (
          <Grid item xs={12} sm={6} md={4} key={kpi.title}>
            <KPICard {...kpi} />
          </Grid>
        ))}
      </Grid>

      {/* 2. Área de Gráficos y Tablas */}
      <Grid container spacing={3}>
        
        {/* Gráfico de Líneas - Ventas Mensuales */}
        <Grid item xs={12} md={8}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Ventas y Costos Mensuales
              </Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="Ventas" 
                      stroke={theme.palette.primary.main} 
                      activeDot={{ r: 8 }} 
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="Costos" 
                      stroke={theme.palette.error.main} 
                      strokeWidth={2} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Componente Adicional - Alertas */}
        <Grid item xs={12} md={4}>
          <Card elevation={3} sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Alertas y Tareas Pendientes
              </Typography>
              <List dense>
                <ListItem><ListItemText primary="Stock Bajo: Producto X (5 unid.)" sx={{color: theme.palette.error.main}}/></ListItem>
                <ListItem><ListItemText primary="Revisar Factura #1001" /></ListItem>
                <ListItem><ListItemText primary="Contactar Nuevo Cliente" /></ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* SE ELIMINÓ EL COMPONENTE MODAL (DIALOG) */}
    </Box>
  );
};

export default Dashboard;