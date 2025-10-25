import React, { useState, useRef } from 'react';
import { 
    Box, 
    Typography,
    Paper,
    Grid,
    Button,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    InputAdornment,
    useTheme
} from '@mui/material'; 
import DeleteIcon from '@mui/icons-material/Delete';
import PrintIcon from '@mui/icons-material/Print';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import { format } from 'date-fns';
// La librería 'react-to-print' ha sido eliminada para evitar errores de dependencia.

// --- Configuración Inicial ---
const LogoAlab = '/LogoAlab.png'; 
const IVA_RATE = 0.16;
const INITIAL_PRODUCT = { descripcion: '', unidad: '', total: 0 };
const INITIAL_ITEM = { descripcion: 'Servicios Eléctricos, Termografía, etc.', unidad: 'Global', cantidad: 1, total: 647500.00 };

const Cotizador = () => {
    const theme = useTheme();
    const componentRef = useRef();

    // Estados
    const [datosCliente, setDatosCliente] = useState({
        cliente: 'CLIENTE SA de CV',
        contacto: 'Contacto',
        correo: 'contacto@cliente.com',
        tel: '55-1234-5678',
        dir: 'Naucalpan de Juárez, Estado de México',
        atencion: 'Sr. Juan Hernández Rangel',
    });
    const [servicios, setServicios] = useState([INITIAL_ITEM]);
    const [nuevoServicio, setNuevoServicio] = useState(INITIAL_PRODUCT);

    // Cálculos
    const subtotal = servicios.reduce((sum, item) => sum + (item.total || 0), 0);
    const iva = subtotal * IVA_RATE;
    const totalPagar = subtotal + iva;
    
    const formatCurrency = (value) => `$${(value || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

    // Handlers
    const handleDatosChange = (e) => {
        setDatosCliente({ ...datosCliente, [e.target.name]: e.target.value });
    };

    const handleNuevoServicioChange = (e) => {
        let value = e.target.value;
        if (e.target.name === 'total') {
            value = parseFloat(value) || 0;
        }
        setNuevoServicio({ ...nuevoServicio, [e.target.name]: value });
    };

    const handleAgregarServicio = () => {
        if (nuevoServicio.descripcion && nuevoServicio.total > 0) {
            setServicios([...servicios, { ...nuevoServicio, cantidad: 1 }]);
            setNuevoServicio(INITIAL_PRODUCT);
        }
    };

    const handleEliminarServicio = (index) => {
        setServicios(servicios.filter((_, i) => i !== index));
    };
    
    // Función de impresión nativa del navegador
    const handlePrint = () => {
        window.print(); 
    };

    // --- Componente de Impresión/PDF (Usando React.forwardRef) ---
    // Este componente es lo único que se imprimirá/generará como PDF
    const ComponentToPrint = React.forwardRef((props, ref) => (
        <Paper ref={ref} sx={{ 
            p: 5, m: 2, maxWidth: '210mm', minHeight: '297mm', margin: 'auto',
            // Estilos para ocultar elementos de la interfaz al imprimir
            '@media print': {
                width: '100%',
                margin: 0,
                boxShadow: 'none'
            }
        }}>
            {/* CABECERA (LOGO y DATOS de la empresa) */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid sx={{ width: { xs: '66.6667%', sm: '66.6667%' } }}>
                    {/* LOGO de ALAB */}
                    <Box sx={{ display: 'flex', alignItems: 'center', height: 60, mb: 1 }}>
                        <img 
                            src={LogoAlab} 
                            alt="Logo ALAB Servicios Eléctricos" 
                            style={{ maxWidth: '200px', height: 'auto' }} 
                            onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/200x50/3f51b5/ffffff?text=LOGO" }}
                        />
                    </Box>
                    <Typography variant="caption" sx={{ mt: 1 }}>
                        Cotización: **CTAL/2025/0096**
                    </Typography>
                </Grid>
                <Grid sx={{ width: { xs: '33.3333%', sm: '33.3333%' }, textAlign: 'right' }}>
                    <Typography variant="body2" fontWeight="bold">NAUCALPAN DE JUÁREZ, ESTADO DE MÉXICO,</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>{format(new Date(), 'dd MMMM yyyy').toUpperCase()}</Typography>
                    <Box sx={{ border: '1px solid #ccc', p: 1 }}>
                        <Typography variant="caption" sx={{ mb: 0.5 }}>ISO 9001 COMPLIANT</Typography>
                    </Box>
                </Grid>
            </Grid>

            {/* INFORMACIÓN DEL CLIENTE */}
            <Paper variant="outlined" sx={{ p: 2, mb: 4 }}>
                <Grid container spacing={1}>
                    {/* Uso de la nueva sintaxis de Grid: sx={{ width: { xs: '50%' } }} en lugar de item xs={6} */}
                    <Grid sx={{ width: { xs: '50%' } }}><Typography variant="body2">**Cliente:** {datosCliente.cliente}</Typography></Grid>
                    <Grid sx={{ width: { xs: '50%' } }}><Typography variant="body2">**Contacto:** {datosCliente.contacto}</Typography></Grid>
                    <Grid sx={{ width: { xs: '50%' } }}><Typography variant="body2">**Dir:** {datosCliente.dir}</Typography></Grid>
                    <Grid sx={{ width: { xs: '50%' } }}><Typography variant="body2">**Tel:** {datosCliente.tel}</Typography></Grid>
                    <Grid sx={{ width: { xs: '100%' } }}><Typography variant="body2">**Atención:** {datosCliente.atencion}</Typography></Grid>
                </Grid>
            </Paper>

            <Typography variant="body1" sx={{ mb: 2, fontStyle: 'italic' }}>
                En atención a su solicitud, me permito enviarle la siguiente propuesta correspondiente a los productos o servicios de su interés:
            </Typography>

            {/* TABLA DE SERVICIOS */}
            <TableContainer sx={{ mb: 4, border: '1px solid black' }}>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: theme.palette.grey[200] }}>
                            <TableCell sx={{ fontWeight: 'bold' }}>Cant.</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Descripción</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Unidad</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {servicios.map((item, index) => (
                            <TableRow key={index}>
                                <TableCell>{item.cantidad}</TableCell>
                                <TableCell>
                                    <Box>
                                        <Typography variant="body2" fontWeight="bold">{item.descripcion}</Typography>
                                    </Box>
                                </TableCell>
                                <TableCell align="right">{item.unidad}</TableCell>
                                <TableCell align="right">{formatCurrency(item.total)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* RESUMEN DE CÁLCULO Y CONDICIONES */}
            <Grid container>
                <Grid sx={{ width: { xs: '50%' } }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>Condiciones Comerciales:</Typography>
                    <Box component="ul" sx={{ pl: 2, fontSize: '0.85rem' }}>
                        <li>Tiempo de ejecución: 5 días de permanencia en planta.</li>
                        <li>5 Semanas para entrega de reportes.</li>
                        <li>Condiciones de la oferta: 30 días.</li>
                        <li>Condiciones de pago: 50% anticipo / 50% contra entrega de reporte y factura.</li>
                        <li>No se considera visita a planta para plática de seguridad, en caso de requerir como personal en planta se realizará una visita por separado.</li>
                        <li>Los trabajos por ejecutar son exclusivamente los descritos en este presupuesto.</li>
                        <li>Los precios no incluyen ningún costo de fletes, salvo los cotizados por separado en caso de requerirlos.</li>
                        <li>En la presente cotización NO se consideran aquellos modelos.</li>
                    </Box>
                </Grid>

                <Grid sx={{ width: { xs: '50%' } }}>
                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid black' }}>
                        <Table size="small">
                            <TableBody>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Subtotal</TableCell>
                                    <TableCell align="right">{formatCurrency(subtotal)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>IVA (16%)</TableCell>
                                    <TableCell align="right">{formatCurrency(iva)}</TableCell>
                                </TableRow>
                                <TableRow sx={{ bgcolor: theme.palette.primary.light }}>
                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>TOTAL A PAGAR</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{formatCurrency(totalPagar)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Typography variant="subtitle2" align="center" sx={{ mt: 1, p: 1, border: '1px solid black', fontWeight: 'bold' }}>
                        VALOR DE PROPUESTA: {totalPagar.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 }).toUpperCase()}
                    </Typography>
                </Grid>
            </Grid>
            
            {/* Pie de página o información de contacto */}
            <Box sx={{ mt: 5, textAlign: 'right', fontSize: '0.75rem' }}>
                <Typography>cotizacion.alab@alab.com</Typography>
                <Typography>Tel: 55-9876-5432</Typography>
            </Box>
        </Paper>
    ));
    // --- Fin Componente de Impresión ---


    return (
        <Box p={3} sx={{
            // CSS para impresión: Oculta la interfaz principal
            '@media print': {
                visibility: 'hidden',
                position: 'absolute',
                top: '-9999px',
                left: '-9999px',
                // Muestra solo el componente de impresión para el PDF
                '& .print-target': {
                    visibility: 'visible',
                    position: 'static',
                }
            }
        }}>
            <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: theme.palette.primary.main }}>
                <RequestQuoteIcon fontSize="large" /> Generador de Cotizaciones ALAB
            </Typography>
            
            {/* Contenedor principal de la interfaz */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* Panel de Datos del Cliente */}
                <Grid sx={{ width: { xs: '100%', md: '50%' } }}>
                    <Paper elevation={3} sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>Datos del Cliente</Typography>
                        <Grid container spacing={2}>
                            {Object.keys(datosCliente).map((key) => (
                                <Grid sx={{ width: { xs: '50%' } }} key={key}>
                                    <TextField
                                        label={key.charAt(0).toUpperCase() + key.slice(1)}
                                        name={key}
                                        value={datosCliente[key]}
                                        onChange={handleDatosChange}
                                        fullWidth
                                        size="small"
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>
                </Grid>

                {/* Panel de Control e Indicadores */}
                <Grid sx={{ width: { xs: '100%', md: '50%' } }}>
                    <Paper elevation={3} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <Box>
                            <Typography variant="h6" gutterBottom>Resumen y Controles</Typography>
                            <Typography variant="body1">**Fecha:** {format(new Date(), 'dd/MM/yyyy')}</Typography>
                            <Typography variant="body1">**IVA Aplicado:** 16%</Typography>
                            <Typography variant="h5" color="success.main" sx={{ mt: 1 }}>Total: {formatCurrency(totalPagar)}</Typography>
                        </Box>
                        <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                            {/* Botón de IMPRIMIR usando window.print() */}
                            <Button 
                                variant="contained" 
                                color="primary" 
                                startIcon={<PrintIcon />} 
                                fullWidth
                                onClick={handlePrint} // Función de impresión nativa
                            >
                                Imprimir
                            </Button>
                            {/* Botón de PDF usando window.print() */}
                            <Button 
                                variant="contained" 
                                color="secondary" 
                                startIcon={<PictureAsPdfIcon />} 
                                fullWidth
                                onClick={handlePrint} // Función de impresión nativa
                            >
                                Guardar PDF
                            </Button>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
            
            {/* Formulario para Agregar Servicios */}
            <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>Agregar Servicio/Producto</Typography>
                <Grid container spacing={2} alignItems="center">
                    <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                        <TextField
                            label="Descripción del Servicio"
                            name="descripcion"
                            value={nuevoServicio.descripcion}
                            onChange={handleNuevoServicioChange}
                            fullWidth
                            size="small"
                        />
                    </Grid>
                    <Grid sx={{ width: { xs: '50%', sm: '25%' } }}>
                         <TextField
                            label="Unidad (Ej. Global, Pieza)"
                            name="unidad"
                            value={nuevoServicio.unidad}
                            onChange={handleNuevoServicioChange}
                            fullWidth
                            size="small"
                        />
                    </Grid>
                    <Grid sx={{ width: { xs: '50%', sm: '16.6667%' } }}>
                        <TextField
                            label="Total (Antes de IVA)"
                            name="total"
                            type="number"
                            value={nuevoServicio.total || ''}
                            onChange={handleNuevoServicioChange}
                            fullWidth
                            size="small"
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                        />
                    </Grid>
                    <Grid sx={{ width: { xs: '100%', sm: '8.3333%' }, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button 
                            variant="contained" 
                            onClick={handleAgregarServicio} 
                            disabled={!nuevoServicio.descripcion || nuevoServicio.total <= 0}
                            sx={{ minWidth: 'auto', p: 1, height: 40 }}
                        >
                            +
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Listado de Servicios Actuales */}
            <TableContainer component={Paper} sx={{ mb: 4 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: theme.palette.grey[100] }}>
                            <TableCell sx={{ fontWeight: 'bold' }}>Descripción</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Unidad</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total (Sin IVA)</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 'bold' }}>Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {servicios.map((item, index) => (
                            <TableRow key={index}>
                                <TableCell>{item.descripcion}</TableCell>
                                <TableCell align="right">{item.unidad}</TableCell>
                                <TableCell align="right">{formatCurrency(item.total)}</TableCell>
                                <TableCell align="center">
                                    <IconButton size="small" color="error" onClick={() => handleEliminarServicio(index)}>
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Visualización del Documento (Renderiza el ComponentToPrint) */}
            {/* Este Box tiene la clase 'print-target' para ser visible solo durante la impresión */}
            <Box className="print-target" sx={{ mt: 5, border: '1px solid #ccc', borderRadius: 2, overflow: 'hidden' }}>
                <Typography variant="h6" sx={{ p: 1, bgcolor: theme.palette.grey[200] }}>Vista Previa de Cotización (Formato PDF/Impresión)</Typography>
                <ComponentToPrint ref={componentRef} />
            </Box>
        </Box>
    );
};

export default Cotizador;