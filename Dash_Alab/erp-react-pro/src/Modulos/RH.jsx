import React, { useState, useEffect, useMemo } from 'react';
import { 
    Box, 
    Typography,
    TextField,
    Button,
    Paper,
    Grid,
    Alert,
    CircularProgress,
    List,
    ListItem,
    ListItemText,
    Divider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    useTheme
} from '@mui/material';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import SaveIcon from '@mui/icons-material/Save';
import RefreshIcon from '@mui/icons-material/Refresh';

// URL de tu API de Python (Flask)
const API_URL = 'http://127.0.0.1:5000/api/empleados'; 

// Función para obtener la lista de empleados de la API
const fetchEmpleados = async (setEmpleados, setIsLoading, setResponse) => {
    setIsLoading(true);
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        const data = await response.json();
        // La API debe devolver un objeto con una clave 'empleados' que es un array.
        setEmpleados(data.empleados || []); 
        setResponse({ type: 'info', message: `Empleados cargados desde SQL Server (${(data.empleados || []).length} registros).` });
    } catch (error) {
        console.error("Error al cargar empleados:", error);
        setResponse({ 
            type: 'error', 
            message: 'Error al conectar con la API o la Base de Datos.',
            details: error.message
        });
        setEmpleados([]); // Limpia la lista si falla la carga
    } finally {
        setIsLoading(false);
    }
};

// Función para generar el EmpleadoID (Solo para visualización)
// La lógica final de ID la maneja la API de Python
const getNextEmpleadoIDDisplay = (empleados, fechaNacimiento) => {
    if (!fechaNacimiento) return '00YY001'; 

    const year = new Date(fechaNacimiento).getFullYear().toString();
    const shortYear = year.slice(-2); 

    // Simulamos la lógica del consecutivo: contamos cuántos hay con ese año
    const empleadosMismoAnio = empleados.filter(e => {
        if (!e.FechaNacimiento) return false;
        return new Date(e.FechaNacimiento).getFullYear().toString().slice(-2) === shortYear;
    });

    const nextSequence = empleadosMismoAnio.length + 1;
    const formattedSequence = nextSequence.toString().padStart(3, '0');

    return `00${shortYear}${formattedSequence}`;
};


const EmpleadoForm = () => {
    const theme = useTheme();
    const [empleados, setEmpleados] = useState([]); 
    const [formData, setFormData] = useState({
        Nombre: '', Apellido: '', Puesto: '', Email: '', Salario: '',
        FechaNacimiento: '', Calle: '', Colonia: '', Municipio: '', Estado: '',
        TipoContrato: 'Permanente', Moneda: 'MXN', CentroCostos: '', Zona: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [response, setResponse] = useState(null); 

    // Carga inicial de datos al montar el componente
    useEffect(() => {
        fetchEmpleados(setEmpleados, setIsLoading, setResponse);
    }, []); 

    // Calcula el próximo ID solo para mostrarlo
    const nextEmpleadoIDDisplay = useMemo(() => {
        return getNextEmpleadoIDDisplay(empleados, formData.FechaNacimiento);
    }, [empleados, formData.FechaNacimiento]);
    
    // Maneja los cambios en los campos del formulario
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    // FUNCIÓN PRINCIPAL PARA GUARDAR EN LA BD VÍA API
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setResponse(null);

        // Validaciones básicas antes de enviar
        if (formData.Salario <= 0 || isNaN(parseFloat(formData.Salario)) || !formData.FechaNacimiento) {
            setResponse({ 
                type: 'error', 
                message: 'Error de validación: El salario debe ser positivo y la fecha de nacimiento es obligatoria.',
                details: ''
            });
            setIsLoading(false);
            return;
        }
        
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    // Asegurar que el salario sea un número antes de enviar
                    Salario: parseFloat(formData.Salario), 
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                 // Si la API devuelve un error 4xx o 5xx
                throw new Error(data.message || `Error en la API: ${response.status}`);
            }

            // Éxito: La API devolvió 201 Created
            setResponse({ 
                type: 'success', 
                message: `¡Empleado ID ${data.id} registrado con éxito en SQL Server!`,
                details: `Nombre: ${data.name}`
            });

            // Limpiar formulario y recargar lista de la DB
            setFormData({ 
                Nombre: '', Apellido: '', Puesto: '', Email: '', Salario: '', FechaNacimiento: '',
                Calle: '', Colonia: '', Municipio: '', Estado: '',
                TipoContrato: 'Permanente', Moneda: 'MXN', CentroCostos: '', Zona: '',
            });
            
            fetchEmpleados(setEmpleados, setIsLoading, setResponse); // Recargar lista
            
        } catch (error) {
            console.error("Error al guardar empleado:", error);
            setResponse({ 
                type: 'error', 
                message: 'Fallo al guardar el empleado.',
                details: error.message
            });
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });
        } catch {
            return dateString;
        }
    };

    // Estilo para forzar el borde negro en focus
    const blackBorderStyle = {
        '& .MuiOutlinedInput-root': {
            '& fieldset': {
                borderColor: 'black',
            },
            '&.Mui-focused fieldset': {
                borderColor: 'black',
            },
        },
    };

    const tipoContratoOptions = ['Permanente', 'Temporal', 'Freelance'];
    const monedaOptions = ['MXN', 'USD', 'EUR'];

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'black' }}>
                <GroupAddIcon fontSize="large" color="action" /> Módulo de Recursos Humanos (RH)
            </Typography>
            
            <Grid container spacing={4}>
                {/* Columna para el formulario de registro */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 4, bgcolor: 'white', color: 'black', mb: 4 }}>
                        <Typography variant="h5" gutterBottom color="primary">
                            Registrar Nuevo Empleado
                        </Typography>
                        
                        {response && (
                            <Alert 
                                severity={response.type} 
                                sx={{ mb: 2 }}
                                onClose={() => setResponse(null)}
                            >
                                <Typography fontWeight="bold">{response.message}</Typography>
                                {response.type === 'error' && <Typography variant="caption">{response.details}</Typography>}
                            </Alert>
                        )}

                        <form onSubmit={handleSubmit}>
                            {/* SECCIÓN 1: DATOS PERSONALES */}
                            <Typography variant="subtitle1" gutterBottom sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>Datos Personales</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <TextField sx={blackBorderStyle} label="Nombre" name="Nombre" value={formData.Nombre} onChange={handleChange} fullWidth required margin="normal" size="small" />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField sx={blackBorderStyle} label="Apellido" name="Apellido" value={formData.Apellido} onChange={handleChange} fullWidth required margin="normal" size="small" />
                                </Grid>
                                {/* Campos de dirección */}
                                <Grid item xs={6}>
                                    <TextField sx={blackBorderStyle} label="Calle" name="Calle" value={formData.Calle} onChange={handleChange} fullWidth required margin="normal" size="small" />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField sx={blackBorderStyle} label="Colonia / Barrio" name="Colonia" value={formData.Colonia} onChange={handleChange} fullWidth required margin="normal" size="small" />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField sx={blackBorderStyle} label="Municipio" name="Municipio" value={formData.Municipio} onChange={handleChange} fullWidth required margin="normal" size="small" />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField sx={blackBorderStyle} label="Estado" name="Estado" value={formData.Estado} onChange={handleChange} fullWidth required margin="normal" size="small" />
                                </Grid>
                            </Grid>
                            
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                disabled={isLoading}
                                sx={{ mt: 3, py: 1.5 }}
                                fullWidth
                            >
                                {isLoading ? 'Guardando...' : 'Guardar Empleado'}
                            </Button>
                        </form>
                    </Paper>
                </Grid>

                {/* Columna para la lista de empleados */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'white', color: 'black' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h5" color="secondary" sx={{color: 'black'}}>
                                Empleados Registrados ({empleados.length})
                            </Typography>
                            <Button 
                                variant="outlined" 
                                size="small"
                                onClick={() => fetchEmpleados(setEmpleados, setIsLoading, setResponse)}
                                startIcon={isLoading ? <CircularProgress size={20} /> : <RefreshIcon />}
                                disabled={isLoading}
                            >
                                Recargar
                            </Button>
                        </Box>

                        {empleados.length === 0 && !isLoading && (
                            <Alert severity="warning">
                                No hay empleados registrados o falló la conexión con la DB.
                            </Alert>
                        )}
                        {isLoading && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                                <CircularProgress />
                            </Box>
                        )}

                        <List sx={{ maxHeight: 700, overflowY: 'auto', mt: 1, border: `1px solid ${theme.palette.grey[300]}`, borderRadius: '4px', color: 'black' }}>
                            {empleados.slice().reverse().map((empleado, index) => ( // Mostrar los más recientes primero
                                <React.Fragment key={empleado.EmpleadoID}>
                                    <ListItem alignItems="flex-start">
                                        <ListItemText 
                                            primary={<Typography variant="subtitle1" fontWeight="bold" sx={{color: 'black'}}>{`${empleado.EmpleadoID} - ${empleado.Nombre} ${empleado.Apellido}`}</Typography>}
                                            secondary={
                                                <>
                                                    <Typography component="span" variant="body2" color="text.primary" sx={{color: 'black'}}>
                                                        Puesto: {empleado.Puesto} | Salario: {empleado.Moneda} {empleado.Salario}
                                                    </Typography>
                                                    <br />
                                                    <Typography component="span" variant="body2" color="text.secondary" sx={{color: 'black'}}>
                                                        C. Costos: {empleado.CentroCostos} | Zona: {empleado.Zona} | Contrato: {empleado.TipoContrato}
                                                    </Typography>
                                                    <br />
                                                    <Typography component="span" variant="caption" color="text.disabled" sx={{color: 'black'}}>
                                                        Dir: {empleado.Calle}, {empleado.Colonia}, {empleado.Municipio}, {empleado.Estado}
                                                    </Typography>
                                                </>
                                            }
                                        />
                                    </ListItem>
                                    {index < empleados.length - 1 && <Divider component="li" />}
                                </React.Fragment>
                            ))}
                        </List>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default EmpleadoForm;