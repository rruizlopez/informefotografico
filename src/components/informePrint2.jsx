// InformePrint.jsx
import { PDFDownloadLink } from "@react-pdf/renderer";
import { useRef, useEffect } from "react";
import InformePDF2 from "./InformePDF2";
import useMapaImagen from "./useMapaImagen";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, GeoJSON } from 'react-leaflet';



export default function InformePrint2({ datos }) {
  if (!datos) return null;

  const mapRef = useRef(null);

  // Captura imagen del mapa
  const mapImg = useMapaImagen(mapRef);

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




  function MapReady({ onMapReady }) {
    const map = useMap();

    useEffect(() => {
      // Se dispara cuando Leaflet terminó de cargar el mapa
      const handleLoad = () => {
        onMapReady(map);
      };

      map.whenReady(handleLoad);     // cuando el mapa está listo
      map.on("load", handleLoad);    // cuando termina de cargar tiles

      return () => {
        map.off("load", handleLoad);
      };
    }, [map]);

    return null;
  }




  return (
    <>
      {/* Mapa REAL en pantalla */}
      <div style={{ height: 250 }}>
        <MapContainer
          center={[parseFloat(latitude), parseFloat(longitude)]}
          zoom={15}
          style={{ height: "100%" }}
        >
          <MapReady onMapReady={(map) => mapRef.current = map} />

          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[parseFloat(latitude), parseFloat(longitude)]} />
        </MapContainer>
      </div>

      {/* Botón para descargar PDF */}
      <PDFDownloadLink
        document={<InformePDF2 datos={datos} mapImg={mapImg} />}
        fileName="informe.pdf"
      >
        {({ loading }) =>
          loading ? "Generando PDF..." : "Descargar Informe PDF"
        }
      </PDFDownloadLink>
    </>
  );
}
