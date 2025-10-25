import React, { useState, useEffect } from 'react';
import { 
    BrowserRouter as Router, 
    Routes, 
    Route, 
    Navigate, 
    useLocation 
} from 'react-router-dom';
import { 
    Box, 
    CssBaseline, 
    Toolbar, 
    AppBar, 
    Typography, 
    Button,
    useTheme,
    CircularProgress,
    Container
} from '@mui/material';

// Componentes

import Sidebar from './Sidebar.jsx'; 
import Dashboard from "./Modulos/Dashboard.jsx"; 
import Contabilidad from "./Modulos/Contabilidad.jsx"; 
import Entrada from "./Modulos/Entrada.jsx"; 
import RH from "./Modulos/RH.jsx";         
import Login from "./pages/Login.jsx"; 
import Ventas from "./Modulos/Ventas.jsx";
import Cotizador from "./Modulos/Cotizador.jsx";



const LogoAlab2 = "src/assets/LogoAlab2.png";

const FACE_API_CDN = "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js";
const drawerWidth = 240;

// Componente Wrapper para rutas protegidas
const MainLayout = ({ children }) => {
    const theme = useTheme();
    const location = useLocation(); 
    
    // cerrar sesión
    const handleLogout = () => {
        localStorage.setItem('isLoggedIn', 'false');
        window.location.replace('/login'); 
    };

    // Título de la página
    let pathName = location.pathname.substring(1);
    let pageTitle = (pathName === '' || pathName === '/') ? 'DASHBOARD' : pathName.toUpperCase();

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            
            {/* AppBar (Barra Superior) */}
            <AppBar 
                position="fixed" 
                sx={{ 
                    width: `calc(100% - ${drawerWidth}px)`, 
                    ml: `${drawerWidth}px`, 
                    backgroundColor: theme.palette.primary.main || '#ffffffff'
                }}
            >
                <Toolbar>
                    <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, gap: 1 }}>
                        <Typography variant="h6" noWrap component="div">
                            ERP - {pageTitle}
                        </Typography>
                    </Box>

                    <Button color="inherit" onClick={handleLogout}>
                        Cerrar Sesión
                    </Button>
                </Toolbar>
            </AppBar>
            
            {/* Sidebar */}
            <Sidebar />
            
            {/* Contenido Principal */}
            <Box
                component="main"
                sx={{ flexGrow: 1, bgcolor: 'background.default', p: 0, width: { sm: `calc(100% - ${drawerWidth}px)` } }}
            >
                <Toolbar /> 
                
                {children} 

            </Box>
        </Box>
    );
};


const App = () => {
    // 1. ESTADO DE AUTENTICACIÓN Y LIBRERÍA
    const [isLoggedIn, setIsLoggedIn] = useState(
        localStorage.getItem('isLoggedIn') === 'true'
    );
    // Estado para rastrear si face-api.js se cargó correctamente
    const [isFaceApiLoaded, setIsFaceApiLoaded] = useState(false); 

    // CARGA DINÁMICA DE FACE-API.JS

    useEffect(() => {
        const script = document.createElement('script');
        script.src = FACE_API_CDN;
        script.async = true;
        
        script.onload = () => {
            console.log("Face-api.js cargado exitosamente.");
            setIsFaceApiLoaded(true);
        };
        script.onerror = () => {
            console.error("Error al cargar Face-api.js desde CDN.");
            setIsFaceApiLoaded(false); 
        };

        document.head.appendChild(script);

        // Función de limpieza
        return () => {
            if (document.head.contains(script)) {
                document.head.removeChild(script);
            }
        };
    }, []); 


    const handleLogin = (status) => {
        setIsLoggedIn(status);
        localStorage.setItem('isLoggedIn', status);
    };


    const LoadingEntrance = () => {
        return (
            <Container sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
                <CircularProgress size={60} sx={{ mb: 2 }} />
                <Typography variant="h6">Cargando la librería de Detección Facial...</Typography>
                <Typography variant="body2">Esto solo sucede una vez al iniciar la aplicación.</Typography>
            </Container>
        );
    }

    // 3. Renderizado Principal y Lógica de Protección de Rutas
    return (
        <Router>
            <Routes>
                
                {/* 1. RUTA DE LOGIN  */}
                <Route path="/login" element={<Login onLogin={handleLogin} />} />
                
                {/* 2. RUTAS PROTEGIDAS (Envueltas en MainLayout) */}
                {isLoggedIn ? (
                    <Route 
                        path="/*" 
                        element={
                            <MainLayout>
                                {/* Rutas dentro del layout */}
                                <Routes>
                                    <Route path="/" element={<Dashboard />} /> 
                                    <Route path="/contabilidad" element={<Contabilidad />} />
                                    
                                    {/* Módulo Ventas*/}
                                    <Route path="/ventas" element={<Ventas />} />

                                    {/* Módulo Cotizador*/}
                                    <Route path="/cotizador" element={<Cotizador />} />
                                    
                                    {/* Módulo RH */}
                                    <Route path="/rh" element={<RH />} />

                                    <Route path="*" element={<Navigate to="/" />} />
                                </Routes>
                            </MainLayout>
                        } 
                    />
                ) : (
                    /* 3. REDIRECCIÓN SI NO ESTÁ AUTENTICADO */
                    <Route path="/*" element={<Navigate to="/login" />} />
                )}
                
            </Routes>
        </Router>
    );
};

export default App;