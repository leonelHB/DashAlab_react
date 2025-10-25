import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
    Box, 
    Typography,
    Button,
    Card,
    CardContent,
    Grid,
    useTheme,
    Alert,
    CircularProgress,
    Chip
} from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import StopIcon from '@mui/icons-material/Stop';

const VpnKeyOutlinedIcon = VpnKeyIcon; // Usamos la versión con Outline para consistencia

// =================================================================
// SIMULACIÓN DE DATOS CONOCIDOS PARA RECONOCIMIENTO
// NOTA: En un caso real, estos datos vendrían de una base de datos.
// Se asume que el objeto faceapi está disponible globalmente.
// =================================================================

const knownFacesData = [
    { label: 'Juan Perez', descriptor: [/* Simulación: Aquí irían 128 números flotantes */] },
    { label: 'Maria Lopez', descriptor: [/* Simulación: Aquí irían 128 números flotantes */] },
    { label: 'Gerardo Salas', descriptor: [/* Simulación: Aquí irían 128 números flotantes */] },
];

const Entrada = () => {
    const theme = useTheme();
    const videoRef = useRef(null); 
    const canvasRef = useRef(null); // Canvas reintroducido para dibujar el nombre
    
    const [status, setStatus] = useState('Verificando librería de IA...');
    const [loading, setLoading] = useState(true);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [stream, setStream] = useState(null);
    const [isDetecting, setIsDetecting] = useState(false);
    const [faceMatcher, setFaceMatcher] = useState(null); // Objeto para el reconocimiento
    const [recognizedName, setRecognizedName] = useState('No identificado');
    
    let detectionInterval = null;
    const DETECTION_THRESHOLD = 0.5; // Umbral de confianza
    const MIN_DISTANCE = 0.6; // Distancia máxima para un match

    // Función para simular la creación de descriptores y el FaceMatcher
    const createFaceMatcher = useCallback(async () => {
        if (typeof faceapi === 'undefined') {
            console.error("FaceAPI no está cargado.");
            return null;
        }

        // 1. Simular la creación de descriptores (Requeriría una imagen de cada persona real)
        // Como no podemos usar imágenes reales, usaremos descriptores aleatorios para la demo
        const labeledDescriptors = knownFacesData.map(data => {
            // Generar un descriptor aleatorio de 128 elementos (Float32Array)
            const randomDescriptor = new Float32Array(Array.from({ length: 128 }, () => Math.random()));
            return new faceapi.LabeledFaceDescriptors(data.label, [randomDescriptor]);
        });
        
        // 2. Crear FaceMatcher
        return new faceapi.FaceMatcher(labeledDescriptors, MIN_DISTANCE);

    }, []);

    // 1. Carga de Modelos de Face-API y creación del FaceMatcher (Añadiendo robustez)
    useEffect(() => {
        const checkFaceApiAndLoadModels = async () => {
            if (typeof faceapi === 'undefined') {
                setStatus('Librería Face-api.js aún no cargada. Reintentando...');
                // Si no está cargada, reintentamos después de un breve período
                setTimeout(checkFaceApiAndLoadModels, 500); 
                return;
            }
            
            // Si llegamos aquí, faceapi está disponible.
            setStatus('Librería Face-api.js detectada. Cargando modelos de IA...');
            setLoading(true);

            try {
                // Se cargan todos los modelos necesarios para la detección y el reconocimiento
                await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
                await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
                await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
                
                setStatus('Modelos de IA cargados. Creando base de datos de rostros...');
                
                const matcher = await createFaceMatcher();
                setFaceMatcher(matcher);

                setModelsLoaded(true);
                setStatus('Modelos y base de datos de reconocimiento listos. Lista para iniciar cámara.');
                setLoading(false);
                
                // Iniciar cámara automáticamente si los modelos cargaron
                startCamera(); 
            } catch (error) {
                console.error("Error al cargar modelos/crear matcher:", error);
                setStatus('ERROR: Fallo al cargar modelos de IA. Verifique su carpeta /models.');
                setLoading(false);
            }
        };
        
        checkFaceApiAndLoadModels();
    // Agregamos createFaceMatcher como dependencia para que useCallback funcione correctamente
    }, [createFaceMatcher]); 
    
    // 2. Control del Stream de la Cámara
    const startCamera = async () => {
        if (!modelsLoaded) return;
        setLoading(true);
        setStatus('Solicitando acceso a la cámara...');
        
        try {
            // Configuración optimizada para cámara
            const newStream = await navigator.mediaDevices.getUserMedia({ 
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = newStream;
            }
            setStream(newStream);
            setStatus('Cámara activa. Presione "Iniciar Reconocimiento".');
            setLoading(false);
        } catch (err) {
            console.error("Error al acceder a la cámara:", err);
            setStatus('ERROR: No se pudo acceder a la cámara. Asegúrate de tener permisos. (Error técnico: ' + err.name + ')');
            setLoading(false);
        }
    };

    const stopCamera = () => {
        if (stream) {
            const tracks = stream.getTracks();
            tracks.forEach(track => track.stop());
            setStream(null);
        }
        clearInterval(detectionInterval);
        setIsDetecting(false);
        setRecognizedName('No identificado');
        setStatus('Cámara y proceso de reconocimiento detenidos.');
        
        // Limpiar canvas
        if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
    };
    
    // 3. Lógica de Reconocimiento Continua
    const runRecognition = () => {
        if (!videoRef.current || !faceMatcher || !canvasRef.current) return;
        
        const videoElement = videoRef.current;
        const canvasElement = canvasRef.current;
        const ctx = canvasElement.getContext('2d');
        const detectionOptions = new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: DETECTION_THRESHOLD });

        // Ajustar canvas al tamaño del video (importante para que se dibuje correctamente)
        const displaySize = { 
            width: videoElement.offsetWidth, 
            height: videoElement.offsetHeight 
        };
        faceapi.matchDimensions(canvasElement, displaySize);


        detectionInterval = setInterval(async () => {
            if (!videoElement || !isDetecting) {
                 clearInterval(detectionInterval);
                 return;
            }
            
            // 1. Detección, Puntos Faciales Y Descriptores
            const fullFaceDescription = await faceapi
                .detectSingleFace(videoElement, detectionOptions)
                .withFaceLandmarks()
                .withFaceDescriptor();

            // Limpiar canvas en cada ciclo
            ctx.clearRect(0, 0, displaySize.width, displaySize.height);

            if (fullFaceDescription) {
                // 2. Escalar la detección al tamaño del canvas
                const resizedDetections = faceapi.resizeResults(fullFaceDescription, displaySize);

                // 3. Reconocimiento (Matching)
                const match = faceMatcher.findBestMatch(fullFaceDescription.descriptor);
                
                const name = match.label;
                setRecognizedName(name);

                // 4. Dibujar la caja y el texto
                const box = resizedDetections.detection.box;
                const drawBox = new faceapi.draw.DrawBox(box, { 
                    label: name + (name !== 'unknown' ? ` (${match.distance.toFixed(2)})` : ''),
                    lineWidth: 3,
                    boxColor: name === 'unknown' ? 'red' : 'green' 
                });
                drawBox.draw(canvasElement);
                
                // Actualizar estado de registro
                if (name !== 'unknown' && match.distance < MIN_DISTANCE) {
                    setStatus(`✅ Reconocimiento exitoso: ${name}. Registrando entrada...`);
                    
                    // Detener la detección inmediatamente después del éxito
                    clearInterval(detectionInterval); 
                    setIsDetecting(false);
                    // Aquí iría la lógica de registro real (por ejemplo, guardar en Firestore)
                } else {
                     setStatus(`Rostro detectado. Desconocido o Match Débil. Distancia: ${match.distance.toFixed(2)}`);
                }

            } else {
                setRecognizedName('No detectado');
                setStatus('Buscando rostro...');
            }
        }, 300); // 300ms de intervalo
    };
    
    const startRecognition = () => {
        if (!stream || isDetecting || !modelsLoaded || !faceMatcher) return;
        
        setIsDetecting(true);
        setStatus('Iniciando reconocimiento continuo...');
        
        const runRecognitionHandler = () => {
            if (videoRef.current.readyState >= 3) {
                 runRecognition();
                 videoRef.current.removeEventListener('loadeddata', runRecognitionHandler);
            }
        };

        if (videoRef.current.readyState >= 3) {
             runRecognition();
        } else {
             videoRef.current.addEventListener('loadeddata', runRecognitionHandler);
        }
    };

    // 4. Renderizado del Componente
    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <VpnKeyOutlinedIcon fontSize="large" color="primary" /> Módulo de Reconocimiento Facial
            </Typography>
            
            <Grid container spacing={4} mt={3}>
                
                {/* Panel de Video y Status */}
                <Grid item xs={12} md={7}>
                    <Card elevation={4}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Reconocimiento en Tiempo Real
                                <Chip 
                                    label={recognizedName === 'No identificado' ? 'Esperando...' : recognizedName === 'unknown' ? 'Desconocido' : recognizedName}
                                    color={recognizedName !== 'No identificado' && recognizedName !== 'unknown' ? 'success' : 'default'}
                                    size="small"
                                    sx={{ ml: 2 }}
                                />
                            </Typography>
                            
                            {/* Contenedor de Video y Canvas */}
                            <Box 
                                sx={{ 
                                    width: '100%', 
                                    maxWidth: 600,
                                    aspectRatio: '4/3', 
                                    backgroundColor: '#333',
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                    position: 'relative', 
                                    margin: '0 auto'
                                }}
                            >
                                {/* Video */}
                                <video 
                                    ref={videoRef} 
                                    autoPlay 
                                    playsInline 
                                    muted
                                    onPlay={() => { 
                                        if (isDetecting) startRecognition(); 
                                    }}
                                    style={{ 
                                        position: 'absolute',
                                        width: '100%', 
                                        height: '100%',
                                        objectFit: 'cover',
                                        transform: 'scaleX(-1)' 
                                    }} 
                                />
                                
                                {/* Canvas reintroducido para dibujar el resultado del reconocimiento */}
                                <canvas 
                                    ref={canvasRef} 
                                    style={{ 
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%', 
                                        height: '100%',
                                        transform: 'scaleX(-1)' // Reflejar canvas
                                    }} 
                                />
                                
                                {/* Overlay de Carga */}
                                {(!modelsLoaded || loading) && (
                                     <Box sx={{ 
                                        position: 'absolute', 
                                        top: 0, left: 0, 
                                        width: '100%', 
                                        height: '100%', 
                                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white'
                                     }}>
                                        <CircularProgress color="inherit" />
                                        <Typography mt={2}>{status}</Typography>
                                    </Box>
                                )}
                            </Box>

                            {/* Alerta de Estado */}
                            <Alert 
                                severity={status.includes('ERROR') ? "error" : status.includes('Reconocimiento') ? "success" : "info"} 
                                sx={{ mt: 2 }}
                            >
                                {status}
                            </Alert>
                            
                            {/* Botones de Control */}
                            <Grid container spacing={2} sx={{ mt: 2 }}>
                                <Grid item xs={12} sm={6}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        fullWidth
                                        onClick={startRecognition}
                                        disabled={isDetecting || !stream || !modelsLoaded}
                                        startIcon={<VideocamIcon />}
                                    >
                                        {isDetecting ? 'Reconociendo...' : 'Iniciar Reconocimiento'}
                                    </Button>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Button
                                        variant="outlined"
                                        color="secondary"
                                        fullWidth
                                        onClick={stopCamera}
                                        disabled={!stream && !isDetecting}
                                        startIcon={<StopIcon />}
                                    >
                                        Detener Cámara/Proceso
                                    </Button>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Historial (Simulación) */}
                <Grid item xs={12} md={5}>
                    <Card elevation={4} sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Empleados Conocidos (Simulado)
                            </Typography>
                            <Box sx={{ 
                                p: 2, 
                                bgcolor: '#f9f9f9', 
                                borderRadius: 1, 
                                height: 300, 
                                overflowY: 'auto' 
                            }}>
                                {knownFacesData.map((entry, index) => (
                                    <Box key={index} sx={{ 
                                        mb: 1, 
                                        p: 1, 
                                        borderRadius: 1,
                                        borderLeft: `3px solid ${theme.palette.success.main}`
                                    }}>
                                        <Typography variant="body1">
                                            {entry.label}
                                        </Typography>
                                    </Box>
                                ))}
                                <Box sx={{ 
                                    mb: 1, 
                                    p: 1, 
                                    borderRadius: 1,
                                    borderLeft: `3px solid ${theme.palette.error.main}`
                                }}>
                                    <Typography variant="body1">
                                        unknown (Desconocido)
                                    </Typography>
                                </Box>
                            </Box>
                            <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                                Nota: El sistema simula la identificación y se detiene al reconocer.
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
            </Grid>
        </Box>
    );
};

export default Entrada;
