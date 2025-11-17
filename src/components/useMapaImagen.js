import { useEffect, useState } from "react";
import leafletImage from "leaflet-image";

export default function useMapaImagen(mapRef) {
  const [img, setImg] = useState(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // GENERAR IMAGEN LUEGO DEL EVENTO "load"
    const generate = () => {
      leafletImage(map, (err, canvas) => {
        if (err) {
          console.error("Error generando imagen del mapa:", err);
          return;
        }
        setImg(canvas.toDataURL("image/png"));
      });
    };

    // Si ya está cargado → generar directamente
    if (map._loaded) {
      generate();
    } else {
      // Si no → esperar a que cargue
      map.once("load", generate);
    }
  }, [mapRef.current]);

  return img;
}
