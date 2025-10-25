import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { 
    Box, 
    Button, 
    TextField, 
    Typography, 
    Card, 
    CardContent, 
    useTheme,
    Divider 
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';


import LogoAlab from '../assets/LogoAlab.png'; 


const Login = ({ onLogin }) => {
    const theme = useTheme();
    const navigate = useNavigate(); 
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');


    const handleLogin = (e) => {
        e.preventDefault();
        setError('');

        if (username === 'admin' && password === 'admin') { 
            onLogin(true); 
            navigate('/'); 
        } else {
            setError('Usuario o contraseña incorrectos. Use admin/admin.');
        }
    };
    

    return (
        <Box 
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',       
                justifyContent: 'center',    
                minHeight: '100vh',          
                width: '100vw',              
                backgroundColor: theme.palette.common.white,
            }}
        >
            <Card 
                sx={{ 
                    maxWidth: 400, 
                    width: '90%', 
                    p: 4, 
                    textAlign: 'center' 
                }} 
                elevation={8}
            >
                <CardContent>
                    
                    {/* LOGO  */}
                    <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
                        <img 
                            src={LogoAlab} 
                            alt="Logo ERP Alab" 
                            style={{ 
                                height: '80px', 
                                width: 'auto',
                            }} 
                        />
                    </Box>
                    
                    <Divider sx={{ mb: 3 }} />

                    <Typography 
                        variant="h5" 
                        component="div" 
                        gutterBottom
                        sx={{ color: theme.palette.primary.main, fontWeight: 600 }} 
                    >
                        Iniciar Sesión
                    </Typography>
                    
                    <Box component="form" onSubmit={handleLogin} sx={{ mt: 2 }}>
                        
                        {/* CAMPO USUARIO */}
                        <TextField
                            label="Usuario"
                            variant="outlined"
                            margin="normal"
                            fullWidth
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            sx={{ mb: 2 }}
                        />
                        
                        {/* CAMPO CONTRASEÑA */}
                        <TextField
                            label="Contraseña"
                            type="password"
                            variant="outlined"
                            margin="normal"
                            fullWidth
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            sx={{ mb: 3 }}
                        />
                        
                        {/* MENSAJE DE ERROR */}
                        {error && (
                            <Typography color="error" variant="body2" sx={{ mb: 2 }}>
                                {error}
                            </Typography>
                        )}
                        
                        {/* BOTÓN DE LOGIN */}
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="success" 
                            size="large"
                            startIcon={<LockOutlinedIcon />}
                            sx={{ py: 1.5 }}
                        >
                            Ingresar
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default Login;