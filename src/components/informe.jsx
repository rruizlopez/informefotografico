import React, { useEffect, useState } from 'react'
import styled from 'styled-components'

import PhotoSection from './photoSection';


import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import ObservacionesCampo from './observacionesCampo';
import { guardarEnLocalStorage, leerLocalStorage } from '../utils/localStorage';
import { cargarArchivo, cargarArchivoGeojson } from '../utils/gestorArchivos';




/* Colors (puedes parametrizar via props si querés) */
const bg = '#2c3e50'
const primary = '#34495e'
const accent = '#e74c3c'
const surface = '#ecf0f1'
const surfaceInner = '#ffffff'
const text = '#2c3e50'

/* Container que imita A4 orientado horizontal similar al ejemplo */
const Wrapper = styled.article`
  width: 100% //min(1100px, 95vw);
  max-width: 1200px;
  background: ${surface};
  padding: 5px;
  border: 3px solid ${primary};
  box-shadow: 0 8px 30px rgba(0,0,0,0.25);
  display: flex;
  flex-direction: column;
  gap: 20px;
  border-radius: 6px;
  min-height: 90vh;

  @media(max-width:900px){
    padding: 16px;
  }
`

const Header = styled.header`
  background: ${primary};
  color: white;
  display:flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-left: 6px solid ${accent};
  border-radius: 4px;
  flex-wrap: wrap;
`

const HeaderLeft = styled.div`
  h1 { margin:0; font-size: 18px; letter-spacing: 1px; }
  p { margin: 4px 0 0 0; font-size: 12px; opacity: .9; }
`

const HeaderRight = styled.div`
  font-weight:700;
  font-size: 14px;
  text-align: right;
  @media(max-width:600px){ width:100%; margin-top:8px; text-align:left;}
`

const ContentRow = styled.section`
  display:flex;
  height: 90vh;
  gap: 5px;
  align-items: stretch;

  @media(max-width:900px){
    flex-direction: column;
    gap: 5px;
  }
`

/* Photo area */

const PhotoHeader = styled.div`
  background: ${primary};
  color: white;
  font-weight:700;
  padding: 8px 10px;
  font-size: 12px;
  border-bottom: 2px solid ${accent};
`

const PhotoContent = styled.div`
  flex:1;
  display:flex;
  align-items:center;
  justify-content:center;
  position:relative;
  padding: 18px;
`

const PhotoPlaceholder = styled.div`
  text-align:center;
  color: #7f8c8d;
  font-weight:700;
  font-size: 13px;
  svg{ width: 90px; height:90px; opacity:0.95; display:block; margin: 0 auto 8px;}
`

/* Info section with table, observations and map */
const InfoSection = styled.div`
  flex: 1;
  display:flex;
  flex-direction:column;
  gap: 5px;
`

const SaveButton = styled.button`
  background: #007bff;
  color: white;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  padding: 10px 14px;
  cursor: pointer;
  transition: background 0.2s;
  margin-bottom: 10px;

  &:hover {
    background: #0056b3;
  }

  &:active {
    transform: scale(0.97);
  }
`;

const Panel = styled.div`
  background: ${surfaceInner};
  border: 3px solid ${primary};
  border-radius: 4px;
  overflow: hidden;
  display:flex;
  flex-direction:column;
`

const PanelHeader = styled.div`
  background: ${primary};
  color: white;
  padding: 8px 10px;
  font-weight:700;
  letter-spacing: 0.6px;
  border-bottom: 2px solid ${accent};
  font-size: 12px;
`

const TableContent = styled.div`
  padding: 12px;
  display:flex;
  flex-direction:column;
  gap:6px;
`

const DataRow = styled.div`
  display:grid;
  grid-template-columns: 110px 1fr;
  gap: 12px;
  align-items:center;
  padding: 6px 0;
  border-bottom: 1px dashed #d6d6d6;
  font-size: 13px;
  color: ${text};

  &:last-child{ border-bottom: none; }
  .label { font-weight:700; text-transform:uppercase; font-size:11px; color:${primary}; }
  .value { font-family: 'Courier New', monospace; font-weight:600; }
`

const ObservationsContent = styled.div`
  padding: 12px;
  color: ${text};
  font-size: 13px;
  line-height: 1.5;
  min-height: 80px;
`

const MapBox = styled.div`
  height: 120px;
  background: #bdc3c7;
  border: 3px solid ${primary};
  border-radius: 4px;
  overflow:hidden;
  display:flex;
  flex-direction:column;
`
const MapBoxFixed = styled.div`
  position: absolute;
  bottom: 3vh;
  left: 20px;
  height: 200px;
  width: 200px;
  background: #bdc3c7;
  border: 3px solid ${primary};
  border-radius: 4px;
  overflow:hidden;
  display:flex;
  flex-direction:column;
  z-index: 100
`


const MapContent = styled.div`
  position:relative;
  flex:1;
  display:flex;
  align-items:center;
  justify-content:center;
  padding: 6px;
`

const MapCrosshair = styled.div`
  position:absolute;
  left:50%;
  top:50%;
  transform:translate(-50%,-50%);
  width:100%;
  height:100%;
  pointer-events:none;

  &::before, &::after {
    content:'';
    position:absolute;
    background:${accent};
  }
  &::before { left:50%; top:0; width:1px; height:100%; }
  &::after { top:50%; left:0; width:100%; height:1px; }
`

const MapPin = styled.div`
  position:absolute;
  width:14px;
  height:14px;
  background: ${accent};
  border:3px solid white;
  border-radius:50%;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  transform: translate(-50%, -50%);
  left:50%;
  top:50%;
`

/* Responsive adjustments for small screens: make photo shorter */
const PhotoSmall = styled.div`
  @media(max-width:500px){ min-height:180px; }
`
//Iconos para el mapa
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

export default function Informe({ datos }) {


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

  const report_title = 'Informe Fotografico'
  const inspector = ''
  const report_number = ''
  const image = datos.url
  const date_time = ''

  const [selectedCoord, setSelectedCoord] = useState(null);
  const [spots, setSpots] = useState(() => {
    const saved = localStorage.getItem("items");
    if (saved !== undefined) {
      return saved ? JSON.parse(saved) : [];
    } else {
      return []
    }
  });
  const [poligono, setPoligono] = useState()

  // Componente auxiliar para mantener el mapa centrado en el marcador
  function CenterMap({ latitude, longitude }) {
    const map = useMap();
    if (latitude && longitude) {
      map.setView([parseFloat(latitude), parseFloat(longitude)], 16);
    }
    return null;
  }

  // Este componente maneja el clic en el mapa y actualiza el estado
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
    //console.log('Coordenada seleccionada:', lat, lng);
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
      prevSpots.filter(item => item.key != key).map(item => item)
    )
  }

  const cargarSpots = () => {
    localStorage.setItem('items', JSON.stringify(spots))
  }

  useEffect(() => {
    cargarSpots()
  }, [spots])

  function handleCargarArchivo(e) {
    cargarArchivo(e, 'items', (e, 'item', (nuevoObjeto) => {
      setSpots(nuevoObjeto); // actualiza el estado automáticamente
    }))
  }

  function handleCargarGeojson(e) {
    cargarArchivoGeojson(e, 'poligono', (nuevoObjeto) => {
      setPoligono(nuevoObjeto); // actualiza el estado automáticamente
    })
  }

  useEffect(() => {
    console.log(poligono)
  }, [poligono])

  

  return (
    <Wrapper role="article" aria-label="Informe técnico fotográfico">
      {/*<Header>
        <HeaderLeft>
          <h1>{report_title}</h1>
          <p>{inspector}</p>
        </HeaderLeft>
        <HeaderRight>{report_number}</HeaderRight>
      </Header>*/}

      <ContentRow>
        {/* Cuadro de Fotografia */}
        <PhotoSection image={image} nombre={nombre} />


        <InfoSection>

          <Panel>
            <PanelHeader>Coordenadas de Fotografia</PanelHeader>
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
            <input
              type="file"
              accept=".txt,.json"
              onChange={(e) => handleCargarArchivo(e, 'items')}
            />
            <input
              type="file"
              accept=".geojson,.json"
              onChange={(e) => handleCargarGeojson(e, 'poligono')}
              title='Seleccionar geojson'
            />
          </Panel>
          {/* Informacion de Campo*/}
          <ObservacionesCampo
            latitude={selectedCoord?.lat}
            longitude={selectedCoord?.lng}
            nombre={nombre}
            setSpots={setSpots}
          />

          { /*  */}


          {/*<Panel>
            <button>Guardar datos</button>
            <PanelHeader>OBSERVACIONES DE CAMPO</PanelHeader>
            <ObservationsContent>{comments}</ObservationsContent>
          </Panel> */}

          <MapBox style={{ flex: 1 }}>
            <PanelHeader>UBICACIÓN GEOGRÁFICA</PanelHeader>
            <MapContent style={{ padding: 0 }}>
              {latitude && longitude ? (
                <MapContainer
                  center={[parseFloat(latitude), parseFloat(longitude)]}
                  zoom={15}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={false}
                >
                  {/*<TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />*/}
                  <TileLayer
                    attribution='Tiles © Esri — Source: Esri, Earthstar Geographics'
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  />
                  <Marker position={[parseFloat(latitude), parseFloat(longitude)]} icon={icon}>
                    {/*<Popup>
                      Lat: {latitude}, Lon: {longitude}
                    </Popup>*/}
                  </Marker>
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
                      position={[spot.latitude, spot.longitude]}
                      icon={greenIcon}

                    >
                      <Popup>
                        Lat: {spot.latitude.toFixed(6)} <br />
                        Lng: {spot.longitude.toFixed(6)} <br />
                        Descripcion: {spot.descripcion} <br />
                        Foto: {spot.foto} <br />
                        <button
                          onClick={() => handleAsignarFoto(spot.key)}
                        >Cambiar Foto</button>
                        <button
                          onClick={() => handleEliminarSpot(spot.key)}
                        >Eliminar</button>
                      </Popup>
                    </Marker>
                  )
                  )}
                  <MapClickHandler onMapClick={handleMapClick} />
                  <CenterMap latitude={latitude} longitude={longitude} />
                </MapContainer>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    color: '#7f8c8d',
                    fontWeight: 700,
                  }}
                >
                  Coordenadas no disponibles
                </div>
              )}
            </MapContent>
          </MapBox>


          {/* Mapa Fijo*/}
          <MapBoxFixed>
            <MapContent style={{ padding: 0 }}>
              {latitude && longitude ? (
                <MapContainer
                  center={[-28.912202, -63.206781]}
                  zoom={10}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='Tiles © Esri — Source: Esri, Earthstar Geographics'
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  />
                  {poligono && <GeoJSON data={poligono} style={{ weight: 2 }} />}
                  <Marker position={[parseFloat(latitude), parseFloat(longitude)]} icon={icon}>
                  </Marker>
                </MapContainer>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    color: '#7f8c8d',
                    fontWeight: 700,
                  }}
                >
                  Coordenadas no disponibles
                </div>
              )}
            </MapContent>
          </MapBoxFixed>
        </InfoSection>
      </ContentRow>
    </Wrapper>
  )
}
