import React, { useState, useEffect, useMemo } from 'react';
import { 
    Box, 
    Typography,
    Paper,
    Grid,
    Alert,
    CircularProgress,
    Card,
    CardContent,
    useTheme
} from '@mui/material';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import PriceCheckIcon from '@mui/icons-material/PriceCheck';
import CommuteIcon from '@mui/icons-material/Commute';

// Registrar componentes de Chart.js
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

// URLs de tu API de Python
const API_URL_DINERO_ENCABEZADO = 'http://127.0.0.1:5000'; 
const API_URL_DINERO_DETALLE = 'http://192.168.120.207:5000'; 

// Función utilitaria para fetch
const fetchData = async (url, errorMsg) => {
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || `Error HTTP: ${response.status}`);
        }
        return data;
    } catch (error) {
        console.error(errorMsg, error);
        return { error: true, message: `${errorMsg}: ${error.message}` };
    }
};

const FinanzasDashboard = () => {
    const theme = useTheme();
    const [encabezados, setEncabezados] = useState([]); 
    const [detalles, setDetalles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [apiError, setApiError] = useState(null); 

    // --- Lógica de Carga Inicial ---
    const loadData = async () => {
        setIsLoading(true);
        setApiError(null);

        const [encabezadosData, detallesData] = await Promise.all([
            fetchData(API_URL_DINERO_ENCABEZADO, 'Fallo al cargar Encabezados (Dinero)'),
            fetchData(API_URL_DINERO_DETALLE, 'Fallo al cargar Transacciones (DineroD)'),
        ]);

        if (encabezadosData.error) {
            setApiError(encabezadosData.message);
        } else {
            setEncabezados(encabezadosData.dinero || []);
        }

        if (detallesData.error) {
             // Si el error es de JSON (HTML devuelto), mostrar un mensaje genérico.
            if (detallesData.message && detallesData.message.includes('Unexpected token')) {
                 setApiError("Error de comunicación: El servidor devolvió HTML en lugar de JSON. (Verifique URLs y API)");
            } else {
                setApiError(detallesData.message);
            }
        } else {
            setDetalles(detallesData.detalle || []);
        }

        setIsLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    // --- CÁLCULOS PRINCIPALES (KPIs y Datos para Gráficos) ---
    const { totalSaldo, totalImpuestos, totalComisiones, graficoSucursal, graficoTipoMovimiento } = useMemo(() => {
        if (encabezados.length === 0 && detalles.length === 0) {
            return {
                totalSaldo: 0, totalImpuestos: 0, totalComisiones: 0, 
                graficoSucursal: { labels: [], data: [] }, 
                graficoTipoMovimiento: { labels: [], data: [] }
            };
        }

        // 1. KPIs Globales
        const totalSaldo = encabezados.reduce((sum, item) => sum + (item.Saldo || 0), 0);
        const totalImpuestos = encabezados.reduce((sum, item) => sum + (item.Impuestos || 0), 0);
        const totalComisiones = encabezados.reduce((sum, item) => sum + (item.Comisiones || 0), 0);

        // 2. Gráfico de Saldos por Sucursal
        const saldosPorSucursal = encabezados.reduce((acc, item) => {
            const sucursal = item.Sucursal || 'Sin Sucursal';
            acc[sucursal] = (acc[sucursal] || 0) + (item.Saldo || 0);
            return acc;
        }, {});

        const graficoSucursal = {
            labels: Object.keys(saldosPorSucursal),
            data: Object.values(saldosPorSucursal),
        };

        // 3. Gráfico de Movimientos Detalle (DineroD)
        const montosPorTipo = detalles.reduce((acc, item) => {
            const tipo = item.TipoMovimiento || 'Otro';
            acc[tipo] = (acc[tipo] || 0) + (item.Monto || 0);
            return acc;
        }, {});

        const graficoTipoMovimiento = {
            labels: Object.keys(montosPorTipo),
            data: Object.values(montosPorTipo),
        };


        return { totalSaldo, totalImpuestos, totalComisiones, graficoSucursal, graficoTipoMovimiento };

    }, [encabezados, detalles]);


    // --- Estructura del Dashboard ---

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
                <CircularProgress size={60} />
                <Typography variant="h6" ml={2}>Cargando datos financieros...</Typography>
            </Box>
        );
    }

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'black' }}>
                <AccountBalanceWalletIcon fontSize="large" color="action" /> Dashboard Financiero 
            </Typography>
            
            {apiError && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setApiError(null)}>
                    <Typography fontWeight="bold">Error Crítico al Cargar Datos</Typography>
                    <Typography variant="caption">{apiError}</Typography>
                </Alert>
            )}

            {/* Fila de Tarjetas (KPIs) */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={4}>
                    <Card elevation={3}>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Typography variant="h6" color="text.secondary">Saldo Total Neto</Typography>
                                <AccountBalanceWalletIcon color="primary" fontSize="large" />
                            </Box>
                            <Typography variant="h3" color="primary.main" sx={{ mt: 1 }}>
                                ${totalSaldo.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">Suma de todos los encabezados</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card elevation={3}>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Typography variant="h6" color="text.secondary">Total Impuestos</Typography>
                                <PriceCheckIcon color="success" fontSize="large" />
                            </Box>
                            <Typography variant="h3" color="success.main" sx={{ mt: 1 }}>
                                ${totalImpuestos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">Impuestos acumulados en Dinero</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card elevation={3}>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Typography variant="h6" color="text.secondary">Total Comisiones</Typography>
                                <AttachMoneyIcon color="error" fontSize="large" />
                            </Box>
                            <Typography variant="h3" color="error.main" sx={{ mt: 1 }}>
                                ${totalComisiones.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">Comisiones acumuladas en Dinero</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Fila de Gráficos */}
            <Grid container spacing={3}>
                
                {/* Gráfico de Barras: Saldo por Sucursal */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h5" gutterBottom>Saldo Actual por Sucursal</Typography>
                        <Bar 
                            data={{
                                labels: graficoSucursal.labels,
                                datasets: [{
                                    label: 'Saldo $',
                                    data: graficoSucursal.data,
                                    backgroundColor: theme.palette.primary.light,
                                    borderColor: theme.palette.primary.main,
                                    borderWidth: 1,
                                }],
                            }}
                            options={{ responsive: true, maintainAspectRatio: false }}
                        />
                    </Paper>
                </Grid>
                
                {/* Gráfico de Pastel: Distribución de Movimientos */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h5" gutterBottom>Distribución de Movimientos Detalle (DineroD)</Typography>
                         <Pie 
                            data={{
                                labels: graficoTipoMovimiento.labels,
                                datasets: [{
                                    label: 'Monto $',
                                    data: graficoTipoMovimiento.data,
                                    backgroundColor: [
                                        theme.palette.success.main, 
                                        theme.palette.error.main, 
                                        theme.palette.warning.main,
                                        theme.palette.info.main,
                                    ],
                                    hoverOffset: 4
                                }],
                            }}
                            options={{ responsive: true, maintainAspectRatio: false }}
                        />
                    </Paper>
                </Grid>

            </Grid>
        </Box>
    );
};

export default FinanzasDashboard;
