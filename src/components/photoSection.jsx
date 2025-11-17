import React, { useState, useRef, useEffect } from 'react';

export default function PhotoSection({ image, nombre, control=true }) {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [start, setStart] = useState({ x: 0, y: 0 });
  const imgRef = useRef(null);


  const zoomIn = () => setZoom((prev) => Math.min(prev + 0.2, 3));
  const zoomOut = () => setZoom((prev) => Math.max(prev - 0.2, 0.5));

  const configurarFoto = () => {
    const datos = {
      key: nombre,
      zoom,
      position,
    };

    // Leer datos previos del localStorage (si existen)
    const datoslocales = localStorage.getItem('configFotos');
    let configs = [];

    try {
      configs = datoslocales ? JSON.parse(datoslocales) : [];
      if (!Array.isArray(configs)) configs = []; // seguridad extra
    } catch (e) {
      console.warn("Error leyendo configFotos:", e);
      configs = [];
    }

    // Buscar si ya existe una configuración para esta foto
    const existe = configs.some(item => item.key === nombre);

    let nuevaConfig;
    if (existe) {
      // Reemplaza la config existente por la nueva
      nuevaConfig = configs.map(item =>
        item.key === nombre ? datos : item
      );
    } else {
      // Agrega la nueva config al array
      nuevaConfig = [...configs, datos];
    }

    // Guardar en localStorage
    localStorage.setItem('configFotos', JSON.stringify(nuevaConfig));
  };

  // 🔹 Cargar configuración guardada al montar o cambiar imagen
  useEffect(() => {
    if (!nombre) return;

    try {
      const datoslocales = localStorage.getItem('configFotos');
      const configs = datoslocales ? JSON.parse(datoslocales) : [];

      if (Array.isArray(configs)) {
        const existente = configs.find((item) => item.key === nombre);
        if (existente) {
          setZoom(existente.zoom ?? 1);
          setPosition(existente.position ?? { x: 0, y: 0 });
          //console.log(`📸 Config cargada para ${nombre}`, existente);
        } else {
          //console.log(`ℹ️ No hay config previa para ${nombre}, usando valores por defecto`);
          setZoom(1);
          setPosition({ x: 0, y: 0 });
        }
      }
    } catch (error) {
      console.warn('Error al leer configFotos:', error);
    }
  }, [nombre]);


  useEffect(() => {
    //console.log(zoom, position)
    configurarFoto()
  }, [zoom, position])


  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    setStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - start.x,
      y: e.clientY - start.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setStart({ x: touch.clientX - position.x, y: touch.clientY - position.y });
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setPosition({
      x: touch.clientX - start.x,
      y: touch.clientY - start.y,
    });

    {/*localStorage.setItem('configFotos',JSON.stringify(
      {key: image}
    ))*/}
  };

  const handleTouchEnd = () => setIsDragging(false);

  return (
    <div
      style={{ position: 'relative', width: '100%', height: '100%' }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Fondo cuadriculado */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(#95a5a6 1px, transparent 1px), linear-gradient(90deg, #95a5a6 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          opacity: 0.12,
          zIndex: 0,
        }}
      />

      {/* Imagen */}
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
          position: 'relative',
          zIndex: 1,
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {image ? (
          <img
            ref={imgRef}
            src={image}
            alt="Registro fotográfico"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
              transition: isDragging ? 'none' : 'transform 0.3s ease',
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              borderRadius: 4,
              userSelect: 'none',
              pointerEvents: 'none', // evita conflictos al arrastrar
            }}
            draggable={false}
          />
        ) : (
          <div style={{ color: '#999', textAlign: 'center' }}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              xmlns="http://www.w3.org/2000/svg"
              width={48}
              height={48}
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.6" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <div>IMAGEN NO DISPONIBLE</div>
          </div>
        )}
      </div>

      {/* Controles de zoom */}
      {control && <div
        style={{
          position: 'absolute',
          bottom: 10,
          right: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          zIndex: 2,
        }}
      >
        <button
          onClick={zoomIn}
          style={{
            background: '#fff',
            border: '1px solid #ccc',
            borderRadius: 6,
            width: 32,
            height: 32,
            fontSize: 18,
            cursor: 'pointer',
          }}
        >
          +
        </button>
        <button
          onClick={zoomOut}
          style={{
            background: '#fff',
            border: '1px solid #ccc',
            borderRadius: 6,
            width: 32,
            height: 32,
            fontSize: 18,
            cursor: 'pointer',
          }}
        >
          −
        </button>
      </div>}
    </div>
  );
}
