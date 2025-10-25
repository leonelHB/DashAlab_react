import React, { useState, useEffect, useMemo } from 'react';
import { 
    Box, 
    Typography,
    Paper,
    Grid,
    Alert,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    useTheme,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TableSortLabel,
    TextField,
    Chip,
    Snackbar,
} from '@mui/material';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PersonIcon from '@mui/icons-material/Person';
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder'; 
import CheckCircleIcon from '@mui/icons-material/CheckCircle'; 
import CancelIcon from '@mui/icons-material/Cancel'; 
import { format } from 'date-fns'; 

// Acceso global a XLSX (asumiendo carga por CDN o importación correcta de 'xlsx')
const XLSX = typeof window !== 'undefined' ? window.XLSX : null; 

// --- 1. DATOS DE PRUEBA (MOCK DATA) ---
const MOCK_VENTAS = [
    { 
        IDVenta: 1001, TipoVenta: 'Mayoreo', Cliente: 'Distribuidora Alfa', Vendedor: 'Juan Pérez', FechaVenta: '2025-10-01T10:30:00', TotalVenta: 15500.50,
        Estatus: 'Vendido', Requerimiento: 'Entrega en 48 horas y factura electrónica urgente.',
        detalle: [
            { Producto: 'Laptop Pro X', Cantidad: 5, PrecioUnitario: 3000.00, Subtotal: 15000.00 },
            { Producto: 'Mouse Inalámbrico', Cantidad: 10, PrecioUnitario: 50.05, Subtotal: 500.50 }
        ]
    },
    { 
        IDVenta: 1002, TipoVenta: 'Menudeo', Cliente: 'María López', Vendedor: 'Ana García', FechaVenta: '2025-10-02T15:15:00', TotalVenta: 899.99,
        Estatus: 'Abierto', Requerimiento: 'Requiere instalación y demo del teclado antes de pagar.',
        detalle: [
            { Producto: 'Teclado Mecánico', Cantidad: 1, PrecioUnitario: 899.99, Subtotal: 899.99 }
        ]
    },
    { 
        IDVenta: 1003, TipoVenta: 'Online', Cliente: 'Web-Client-901', Vendedor: 'Juan Pérez', FechaVenta: '2025-10-03T09:00:00', TotalVenta: 5000.00,
        Estatus: 'Cerrado', Requerimiento: 'Ninguno, pago realizado con tarjeta de crédito.',
        detalle: [
            { Producto: 'Monitor 4K', Cantidad: 1, PrecioUnitario: 5000.00, Subtotal: 5000.00 }
        ]
    },
    { 
        IDVenta: 1004, TipoVenta: 'Mayoreo', Cliente: 'Tech Solutions SA', Vendedor: 'Ana García', FechaVenta: '2025-10-04T11:45:00', TotalVenta: 22000.00,
        Estatus: 'Cancelado', Requerimiento: 'El cliente cambió de opinión sobre el modelo del servidor.',
        detalle: [
            { Producto: 'Servidor Rack', Cantidad: 1, PrecioUnitario: 22000.00, Subtotal: 22000.00 }
        ]
    },
];

// --- Colores y Componentes para Estatus ---
const getStatusChip = (status, theme) => {
    switch (status) {
        case 'Vendido':
            return <Chip size="small" label="Vendido" color="success" icon={<CheckCircleIcon />} />;
        case 'Abierto':
            return <Chip size="small" label="Abierto" color="warning" icon={<QueryBuilderIcon />} />;
        case 'Cerrado':
            return <Chip size="small" label="Cerrado" sx={{ bgcolor: theme.palette.info.main, color: 'white' }} icon={<CancelIcon />} />;
        case 'Cancelado':
            return <Chip size="small" label="Cancelado" color="error" icon={<CancelIcon />} />;
        default:
            return <Chip size="small" label="Desconocido" />;
    }
};

// --- Funciones de Utilidad para Ordenamiento (sin cambios) ---
const descendingComparator = (a, b, orderBy) => {
    if (b[orderBy] < a[orderBy]) return -1;
    if (b[orderBy] > a[orderBy]) return 1;
    return 0;
};

const getComparator = (order, orderBy) => {
    return order === 'desc'
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy);
};

const stableSort = (array, comparator) => {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) return order;
        return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
};

// --- 3. Función de Exportación a Excel ---
const exportToExcel = (data, setNotification) => {
    if (!XLSX) {
        setNotification({ type: 'error', message: 'Error: La librería de Excel (xlsx) no está cargada. Asegúrese de la instalación o script CDN.' });
        return;
    }
    if (data.length === 0) {
        setNotification({ type: 'warning', message: 'No hay datos para exportar.' });
        return;
    }

    // A. Preparar datos sin procesar (incluyendo Estatus y Requerimiento)
    const rawData = data.map(v => ({
        IDVenta: v.IDVenta,
        TipoVenta: v.TipoVenta,
        Cliente: v.Cliente,
        Vendedor: v.Vendedor,
        FechaVenta: format(new Date(v.FechaVenta), 'yyyy-MM-dd HH:mm'),
        TotalVenta: v.TotalVenta,
        Estatus: v.Estatus, 
        NuevoRequerimiento: v.Requerimiento 
    }));

    // B. Preparar datos para estadísticas (Gráfico de Ventas por Vendedor y Estatus)
    const statsVendedor = data.reduce((acc, item) => {
        const vendedor = item.Vendedor || 'N/A';
        acc[vendedor] = (acc[vendedor] || 0) + (item.TotalVenta || 0);
        return acc;
    }, {});
    
    const statsEstatus = data.reduce((acc, item) => {
        const estatus = item.Estatus || 'N/A';
        acc[estatus] = (acc[estatus] || 0) + 1; // Contar por estatus
        return acc;
    }, {});

    const chartExportVendedor = Object.keys(statsVendedor).map(vendedor => ({
        Vendedor: vendedor,
        'Total Vendido ($)': statsVendedor[vendedor]
    }));

    const chartExportEstatus = Object.keys(statsEstatus).map(estatus => ({
        Estatus: estatus,
        'Total Cuentas': statsEstatus[estatus]
    }));
    
    // C. Crear Hojas de Excel
    const ws_data = XLSX.utils.json_to_sheet(rawData);
    const ws_stats_vendedor = XLSX.utils.json_to_sheet(chartExportVendedor);
    const ws_stats_estatus = XLSX.utils.json_to_sheet(chartExportEstatus);
    
    // Configurar encabezados de estadísticas
    XLSX.utils.sheet_add_aoa(ws_stats_vendedor, [["**DATOS PARA GRÁFICO (Total Ventas por Vendedor)**"]], { origin: -1 });
    XLSX.utils.sheet_add_aoa(ws_stats_estatus, [["**DATOS PARA GRÁFICO (Conteo por Estatus)**"]], { origin: -1 });

    // D. Crear Libro y Exportar (3 hojas)
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws_data, "Ventas_Detalle");
    XLSX.utils.book_append_sheet(wb, ws_stats_vendedor, "Estadisticas_Vendedor");
    XLSX.utils.book_append_sheet(wb, ws_stats_estatus, "Estadisticas_Estatus"); 
    
    XLSX.writeFile(wb, "Reporte_Ventas_Completo.xlsx");

    setNotification({ type: 'success', message: 'Exportación a Excel completada con éxito. Archivo con datos y 2 hojas de estadísticas.' });
};


const Ventas = () => { // 🚀 Nombre del componente verificado como 'Ventas'
    const theme = useTheme();
    const [ventas, setVentas] = useState([]); 
    const [isLoading, setIsLoading] = useState(true);
    const [apiError, setApiError] = useState(null); 
    const [selectedVenta, setSelectedVenta] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    
    const [notification, setNotification] = useState(null); 

    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('FechaVenta');
    const [searchTerm, setSearchTerm] = useState('');

    // --- Carga de Datos (Simulada) ---
    useEffect(() => {
        setIsLoading(true);
        setTimeout(() => {
            try {
                setVentas(MOCK_VENTAS);
                setIsLoading(false);
            } catch (error) {
                setApiError("Error simulado al cargar datos de ventas.");
                setIsLoading(false);
            }
        }, 800);
    }, []);

    // --- Handlers de Interacción ---
    const handleViewDetail = (venta) => {
        setSelectedVenta(venta);
        setIsDetailModalOpen(true);
    };

    const handleRequestSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };
    
    // --- Lógica de Filtro y Ordenamiento ---
    const filteredVentas = useMemo(() => {
        const lowerCaseSearch = searchTerm.toLowerCase();
        return ventas.filter(venta => 
            venta.Cliente.toLowerCase().includes(lowerCaseSearch) ||
            venta.Vendedor.toLowerCase().includes(lowerCaseSearch) ||
            venta.TipoVenta.toLowerCase().includes(lowerCaseSearch) ||
            venta.Estatus.toLowerCase().includes(lowerCaseSearch) || 
            String(venta.IDVenta).includes(lowerCaseSearch)
        );
    }, [ventas, searchTerm]);


    const sortedVentas = useMemo(() => {
        return stableSort(filteredVentas, getComparator(order, orderBy));
    }, [filteredVentas, order, orderBy]);
    
    // Estilos de la cabecera de la tabla
    const headCells = [
        { id: 'IDVenta', numeric: true, label: 'ID' },
        { id: 'TipoVenta', numeric: false, label: 'Tipo de Venta' },
        { id: 'Cliente', numeric: false, label: 'Cliente' },
        { id: 'Vendedor', numeric: false, label: 'Vendedor' },
        { id: 'FechaVenta', numeric: false, label: 'Fecha' },
        { id: 'Estatus', numeric: false, label: 'Estatus' }, 
        { id: 'TotalVenta', numeric: true, label: 'Total' },
        { id: 'Acciones', numeric: false, label: '' },
    ];

    // --- Renderizado del Dashboard ---

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
                <CircularProgress size={60} />
                <Typography variant="h6" ml={2}>Cargando datos de ventas...</Typography>
            </Box>
        );
    }
    
    const totalGeneral = ventas.reduce((sum, v) => v.Estatus === 'Vendido' ? sum + v.TotalVenta : sum, 0);
    const cuentasAbiertas = ventas.filter(v => v.Estatus === 'Abierto').length;


    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: theme.palette.primary.main }}>
                <PointOfSaleIcon fontSize="large" /> Tablero de Ventas
            </Typography>
            
            {apiError && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setApiError(null)}>
                    <Typography fontWeight="bold">Error al Cargar Datos</Typography>
                    <Typography variant="caption">{apiError}</Typography>
                </Alert>
            )}

            {/* Fila de Tarjetas (KPIs) */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, borderLeft: `5px solid ${theme.palette.success.main}`, borderRadius: 2 }}>
                        <AttachMoneyIcon color="success" sx={{ fontSize: 40 }} />
                        <Box>
                            <Typography variant="h6">Total Vendido (Estatus: Vendido)</Typography>
                            <Typography variant="h4" fontWeight="bold" color="success.main">
                                ${totalGeneral.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>
                 <Grid item xs={12} sm={6} md={4}>
                    <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, borderLeft: `5px solid ${theme.palette.warning.main}`, borderRadius: 2 }}>
                        <QueryBuilderIcon color="warning" sx={{ fontSize: 40 }} />
                        <Box>
                            <Typography variant="h6">Cuentas Abiertas (Requiere Seguimiento)</Typography>
                            <Typography variant="h4" fontWeight="bold" color="warning.main">
                                {cuentasAbiertas}
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<DownloadIcon />}
                        onClick={() => exportToExcel(ventas, setNotification)}
                        disabled={ventas.length === 0}
                        sx={{ height: '100%', py: 3, width: '100%', fontSize: '1.1rem', borderRadius: 2 }}
                    >
                        Exportar a Excel (Datos y Estadísticas)
                    </Button>
                </Grid>
            </Grid>

            {/* Filtro y Tabla */}
            <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h5" gutterBottom>Listado de Ventas</Typography>
                <TextField
                    label="Buscar Cliente, Vendedor, ID o Estatus"
                    variant="outlined"
                    size="small"
                    fullWidth
                    sx={{ mb: 2 }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <TableContainer>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow sx={{ bgcolor: theme.palette.grey[100] }}>
                                {headCells.map((headCell) => (
                                    <TableCell
                                        key={headCell.id}
                                        align={headCell.numeric ? 'right' : 'left'}
                                        sortDirection={orderBy === headCell.id ? order : false}
                                    >
                                        {headCell.id !== 'Acciones' ? (
                                            <TableSortLabel
                                                active={orderBy === headCell.id}
                                                direction={orderBy === headCell.id ? order : 'asc'}
                                                onClick={() => handleRequestSort(headCell.id)}
                                            >
                                                <Typography fontWeight="bold">{headCell.label}</Typography>
                                            </TableSortLabel>
                                        ) : (
                                            <Typography fontWeight="bold">{headCell.label}</Typography>
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sortedVentas.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        No se encontraron ventas.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                sortedVentas.map((row) => (
                                    <TableRow 
                                        hover 
                                        key={row.IDVenta} 
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                        <TableCell align="left" component="th" scope="row">
                                            <Chip label={`#${row.IDVenta}`} color="primary" size="small" />
                                        </TableCell>
                                        <TableCell align="left">{row.TipoVenta}</TableCell>
                                        <TableCell align="left">{row.Cliente}</TableCell>
                                        <TableCell align="left">{row.Vendedor}</TableCell>
                                        <TableCell align="left">{format(new Date(row.FechaVenta), 'dd/MM/yyyy HH:mm')}</TableCell>
                                        <TableCell align="left">
                                            {getStatusChip(row.Estatus, theme)}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Typography fontWeight="bold" color="success.dark">
                                                ${row.TotalVenta.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                            <Button 
                                                size="small" 
                                                startIcon={<VisibilityIcon />} 
                                                onClick={() => handleViewDetail(row)}
                                            >
                                                Detalle
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Modal de Detalle de Venta */}
            <Dialog 
                open={isDetailModalOpen} 
                onClose={() => setIsDetailModalOpen(false)} 
                maxWidth="md" 
                fullWidth
            >
                {selectedVenta && (
                    <>
                        <DialogTitle sx={{ bgcolor: theme.palette.primary.main, color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                             Detalle de Venta #{selectedVenta.IDVenta}
                             {getStatusChip(selectedVenta.Estatus, theme)}
                        </DialogTitle>
                        <DialogContent dividers>
                            {/* Información principal de la venta */}
                            <Grid container spacing={2} sx={{ mb: 3 }}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Typography variant="caption" color="textSecondary">Cliente</Typography>
                                    <Typography variant="subtitle1" fontWeight="bold">{selectedVenta.Cliente}</Typography>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Typography variant="caption" color="textSecondary">Vendedor</Typography>
                                    <Typography variant="subtitle1">{selectedVenta.Vendedor}</Typography>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Typography variant="caption" color="textSecondary">Fecha</Typography>
                                    <Typography variant="subtitle1">{format(new Date(selectedVenta.FechaVenta), 'dd/MM/yyyy HH:mm')}</Typography>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Typography variant="caption" color="textSecondary">Total Venta</Typography>
                                    <Typography variant="h6" color="success.dark" fontWeight="bold">
                                        ${selectedVenta.TotalVenta.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                    </Typography>
                                </Grid>
                            </Grid>

                            {/* Nuevo Requerimiento */}
                            <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: theme.palette.grey[50] }}>
                                <Typography variant="h6" color="primary">Nuevo Requerimiento del Cliente</Typography>
                                <Typography variant="body1">{selectedVenta.Requerimiento}</Typography>
                            </Paper>


                            <Typography variant="h6" gutterBottom>Productos Vendidos</Typography>
                            <TableContainer component={Paper} elevation={1}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: theme.palette.grey[100] }}>
                                            <TableCell>Producto</TableCell>
                                            <TableCell align="right">Cantidad</TableCell>
                                            <TableCell align="right">Precio Unitario</TableCell>
                                            <TableCell align="right">Subtotal</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {selectedVenta.detalle.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{item.Producto}</TableCell>
                                                <TableCell align="right">{item.Cantidad}</TableCell>
                                                <TableCell align="right">${item.PrecioUnitario.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</TableCell>
                                                <TableCell align="right">
                                                    <Typography fontWeight="bold">
                                                        ${item.Subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setIsDetailModalOpen(false)} variant="outlined">Cerrar</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>

            {/* Notificación (Snackbar) */}
            <Snackbar
                open={!!notification}
                autoHideDuration={6000}
                onClose={() => setNotification(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert 
                    onClose={() => setNotification(null)} 
                    severity={notification?.type || 'info'} 
                    sx={{ width: '100%' }}
                >
                    {notification?.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Ventas;