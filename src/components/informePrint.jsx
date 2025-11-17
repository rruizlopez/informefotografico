import React, { useEffect, useState } from 'react'
import styled from 'styled-components'

import { PDFDownloadLink, Document, Page, Text } from '@react-pdf/renderer';

import PhotoSection from './photoSection';

import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, GeoJSON } from 'react-leaflet';
import leafletImage from 'leaflet-image';

import L from 'leaflet';
import ObservacionesCampo from './observacionesCampo';
import { guardarEnLocalStorage, leerLocalStorage } from '../utils/localStorage';
import { cargarArchivo, cargarArchivoGeojson } from '../utils/gestorArchivos';

/* Colors más profesionales */
const bg = '#fafafa';
const primary = '#2c3e50';
const accent = '#c0392b';
const surface = '#ffffff';
const surfaceInner = '#ffffff';
const text = '#2c3e50';

/* CONTENEDOR PRINCIPAL */
const Wrapper = styled.article`
  width: 100%;
  max-width: 1400px;
  height: 100%;
  margin: 8px auto;
  padding: 20px;

  background: ${surface};
  border: 1px solid #dcdcdc;
  border-radius: 8px;

  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

/* HEADER INSTITUCIONAL */
const Header = styled.header`
  background: ${primary};
  color: white;

  display: flex;
  justify-content: space-between;
  align-items: center;

  padding: 14px 20px;
  border-radius: 6px;
  border-left: 8px solid ${accent};
  box-shadow: inset 0 0 4px rgba(0,0,0,0.35);
`;

const HeaderLeft = styled.div`
  h1 { margin: 0; font-size: 18px; letter-spacing: 1px; }
  p { margin: 4px 0 0 0; font-size: 12px; opacity: .9; }
`;

const HeaderRight = styled.div`
  font-weight: 700;
  font-size: 14px;
  text-align: right;
  @media(max-width:600px){ width:100%; margin-top:8px; text-align:left; }
`;

/* LAYOUT 2 COLUMNAS */
const ContentRow = styled.section`
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  height: calc(100vh - 120px);
  gap: 20px;

  @media(max-width: 900px){
    grid-template-columns: 1fr;
    height: auto;
  }
`;

/* FOTO */
const PhotoHeader = styled.div`
  background: ${primary};
  color: white;
  font-weight: 600;
  padding: 10px 14px;
  font-size: 13px;
  border-bottom: 3px solid ${accent};
  border-radius: 6px 6px 0 0;
`;

const PhotoContent = styled.div`
  flex: 1;
  padding: 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f7f7f7;
  border: 1px solid #ddd;
  border-radius: 0 0 6px 6px;
`;

const PhotoPlaceholder = styled.div`
  text-align:center;
  color: #7f8c8d;
  font-weight:700;
  font-size: 13px;
`;

/* PANEL INFORMACIÓN */
const InfoSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Panel = styled.div`
  background: ${surfaceInner};
  border: 1px solid #cfcfcf;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const PanelHeader = styled.div`
  background: ${primary};
  color: white;
  padding: 10px 14px;
  font-weight: 600;
  border-bottom: 2px solid ${accent};
  font-size: 13px;
  letter-spacing: .5px;
`;

const TableContent = styled.div`
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const DataRow = styled.div`
  display: grid;
  grid-template-columns: 120px 1fr;
  padding: 8px 0;
  gap: 10px;
  border-bottom: 1px solid #e6e6e6;

  font-size: 13px;
  color: ${text};

  &:last-child { border-bottom: none; }

  .label {
    font-weight: 700;
    color: ${primary};
    text-transform: uppercase;
    font-size: 11px;
  }

  .value {
    font-family: 'Consolas', monospace;
    font-weight: 600;
    color: #333;
  }
`;

/* MAPAS */
const MapBox = styled.div`
  height: 340px;
  background: #f2f2f2;
  border: 1px solid #bfc4c6;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  margin-top: 10px;
`;

const MapBoxFixed = styled.div`
  height: 150px;
  margin-top: 10px;

  background: #f2f2f2;
  border: 1px solid #bfc4c6;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const MapContent = styled.div`
  position: relative;
  flex: 1;
  padding: 4px;
  border-top: 1px solid #dcdcdc;
`;

/* ICONOS */
const icon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function InformePrint({ datos }) {

  if (!datos) return null;

  const {
    nombre = '',
    url = '',
    date = '',
    camera = '',
    latitude = '',
    longitude = '',
    altitude = '',
    comments = 'Sin observaciones registradas',
  } = datos;

  const image = datos.url;

  const [selectedCoord, setSelectedCoord] = useState(null);
  const [spots, setSpots] = useState(() => {
    const saved = localStorage.getItem("items");
    if (saved !== undefined) {
      return saved ? JSON.parse(saved) : [];
    } else {
      return []
    }
  });
  const [poligono, setPoligono] = useState();

  function CenterMap({ latitude, longitude }) {
    const map = useMap();
    if (latitude && longitude) {
      map.setView([parseFloat(latitude), parseFloat(longitude)], 16);
    }
    return null;
  }

  function MapClickHandler({ onMapClick }) {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        onMapClick({ lat, lng });
      },
    });
    return null;
  }

  const handleMapClick = ({ lat, lng }) => {
    setSelectedCoord({ lat, lng });
  };

  const handleAsignarFoto = (key) => {
    setSpots(prevSpots =>
      prevSpots.map(item =>
        item.key === key ? { ...item, foto: nombre } : item
      )
    )
  };

  const handleEliminarSpot = (key) => {
    setSpots(prevSpots =>
      prevSpots.filter(item => item.key !== key)
    )
  };

  const cargarSpots = () => {
    localStorage.setItem('items', JSON.stringify(spots));
  };

  useEffect(() => {
    cargarSpots();
  }, [spots]);

  function handleCargarArchivo(e) {
    cargarArchivo(e, 'items', (nuevo) => {
      setSpots(nuevo);
    });
  }

  function handleCargarGeojson(e) {
    cargarArchivoGeojson(e, 'poligono', (nuevoObj) => {
      setPoligono(nuevoObj);
    });
  }

  useEffect(() => {
    setPoligono(JSON.parse(localStorage.getItem('poligono')));
  }, []);


  return (
    <Wrapper role="article" aria-label="Informe técnico fotográfico">

      <ContentRow>

        {/* FOTO */}
        <PhotoSection image={image} nombre={nombre} control={false} />

        {/* PANEL DERECHO */}
        <InfoSection>

          <Panel>
            <PanelHeader>Coordenadas de Fotografía {nombre}</PanelHeader>
            <TableContent>
              <DataRow>
                <div className="label">Latitud:</div>
                <div className="value">{latitude}</div>
              </DataRow>
              <DataRow>
                <div className="label">Longitud:</div>
                <div className="value">{longitude}</div>
              </DataRow>
            </TableContent>
          </Panel>

          {/* MAPA PRINCIPAL */}
          <MapBox>
            <PanelHeader>Ubicación Geográfica</PanelHeader>
            <MapContent>
              {latitude && longitude ? (
                <MapContainer
                  center={[parseFloat(latitude), parseFloat(longitude)]}
                  zoom={15}
                  zoomControl={false}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    attribution='Tiles © Esri — Source: Esri, Earthstar Geographics'
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  />
                  <Marker position={[parseFloat(latitude), parseFloat(longitude)]} icon={icon} />

                  {selectedCoord && (
                    <Marker position={[selectedCoord.lat, selectedCoord.lng]} icon={redIcon}>
                      <Popup>
                        Lat: {selectedCoord.lat.toFixed(6)} <br />
                        Lng: {selectedCoord.lng.toFixed(6)}
                      </Popup>
                    </Marker>
                  )}

                  {spots && spots.map(spot => (
                    <Marker
                      key={spot.key}
                      position={[spot.latitude, spot.longitude]}
                      icon={greenIcon}
                    >
                      <Popup>
                        Lat: {spot.latitude.toFixed(6)} <br />
                        Lng: {spot.longitude.toFixed(6)} <br />
                        Descripción: {spot.descripcion} <br />
                        Foto: {spot.foto} <br />

                        <button onClick={() => handleAsignarFoto(spot.key)}>
                          Cambiar Foto
                        </button>
                        <button onClick={() => handleEliminarSpot(spot.key)}>
                          Eliminar
                        </button>
                      </Popup>
                    </Marker>
                  ))}

                  <MapClickHandler onMapClick={handleMapClick} />
                  <CenterMap latitude={latitude} longitude={longitude} />
                </MapContainer>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: '#7f8c8d',
                  fontWeight: 700,
                }}>
                  Coordenadas no disponibles
                </div>
              )}
            </MapContent>
          </MapBox>

          {/* MAPA PEQUEÑO */}
          <MapBoxFixed>
            <MapContainer
              center={[parseFloat(latitude), parseFloat(longitude)]}
              zoom={10}
              zoomControl={false}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='Tiles © Esri — Source: Esri, Earthstar Geographics'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
              <Marker position={[parseFloat(latitude), parseFloat(longitude)]} icon={icon} />
            </MapContainer>
          </MapBoxFixed>

        </InfoSection>

      </ContentRow>
    </Wrapper>
  );
}
