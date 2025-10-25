import React from 'react';
import { 
    Drawer, 
    Toolbar, 
    List, 
    ListItem, 
    ListItemButton, 
    ListItemIcon, 
    ListItemText,
    Divider,
    Box,
    Typography
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import GroupIcon from '@mui/icons-material/Group'; 
import { Link, useLocation } from 'react-router-dom';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ReceiptIcon from '@mui/icons-material/Receipt';

const drawerWidth = 240;


const LogoAlab2 = "src/assets/LogoAlab2.png";


const Sidebar = () => {
    const location = useLocation();

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
        { text: 'Contabilidad', icon: <AccountBalanceIcon />, path: '/contabilidad' },
        { text: 'Recursos Humanos', icon: <GroupIcon />, path: '/rh' }, 
        { text: 'Ventas', icon: <AttachMoneyIcon/>, path: '/ventas'},
        {text: 'Cotizador', icon: <ReceiptIcon/>, path: '/cotizador'},
    ];

    return (
        <Drawer
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    backgroundColor: '#ffffffff',
                },
            }}
            variant="permanent"
            anchor="center"
        >
            {/* Encabezado del Sidebar con el Logo */}
            <Toolbar sx={{ backgroundColor: '#1094bdff', color: 'white' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <img 
                        src={LogoAlab2} 
                        alt="LogoAlab2" 
                        style={{ height: 100, maxWidth: '100%' }} // Ajustamos el tamaño para el sidebar
                        filter= "invert (100%)"
                        onError={(e) => { 
                            e.target.style.display = 'none'; 
                            // Texto de respaldo si la imagen falla
                            e.target.parentNode.innerHTML += '<span style="font-weight: bold;">LogoAlab2</span>';
                        }}
                    />
                </Box>
            </Toolbar>
            <Divider />
            
            {/* Lista de Navegación */}
            <List>
                {menuItems.map((item) => (
                    <ListItem 
                        key={item.text} 
                        disablePadding 
                        component={Link} 
                        to={item.path}
                        sx={{
                            color: 'inherit', 
                            textDecoration: 'none',
                            // Estilo para el elemento activo
                            backgroundColor: location.pathname === item.path ? '#1094bdff' : 'inherit',
                            '&:hover': {
                                backgroundColor: location.pathname === item.path ? '#e0e0e0' : '#eeeeee',
                            }
                        }}
                    >
                        <ListItemButton>
                            <ListItemIcon sx={{ color: location.pathname === item.path ? '#edeff3ff' : 'gray' }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
            <Divider />
            
            {/* Pie de página del Sidebar */}
            <Box sx={{ p: 2, mt: 'auto', textAlign: 'center' }}>
                <Typography variant="caption" color="textSecondary">
                    ©2025 HyperBit
                </Typography>
            </Box>
        </Drawer>
    );
};

export default Sidebar;