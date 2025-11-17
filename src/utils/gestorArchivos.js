export function guardarArchivo(nombreItem, nombreArchivo = 'item.txt') {
  // Leer el item desde localStorage
  const item = localStorage.getItem(nombreItem);

  if (!item) {
    console.error(`No existe un item con el nombre "${nombreItem}" en localStorage.`);
    return;
  }

  // Crear un blob de texto con formato JSON bonito
  const blob = new Blob([JSON.stringify(JSON.parse(item), null, 2)], {
    type: 'text/plain;charset=utf-8'
  });

  // Crear un enlace temporal para descargar el archivo
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = nombreArchivo;

  // Simular clic para descargar
  enlace.click();

  // Limpiar URL temporal
  URL.revokeObjectURL(enlace.href);
}

export function cargarArchivo(event, nombreItem = 'item', onImportado) {
  const archivo = event.target.files[0];
  if (!archivo) {
    console.error('No se seleccionó ningún archivo.');
    return;
  }

  const lector = new FileReader();

  lector.onload = (e) => {
    try {
      const contenido = e.target.result;
      const objeto = JSON.parse(contenido); // convierte texto JSON a objeto
      localStorage.setItem(nombreItem, JSON.stringify(objeto));
      //console.log(`✅ Se guardó el ítem "${nombreItem}" en localStorage.`);

      // Ejecutar callback si existe
      if (typeof onImportado === 'function') {
        onImportado(objeto);
      }



    } catch (error) {
      console.error('❌ Error al leer el archivo o parsear JSON:', error);
    }
  };

  lector.readAsText(archivo);
}

export function cargarArchivoGeojson(event, nombreItem = 'poligono', onImportado) {
  const archivo = event.target.files[0];
  if (!archivo) {
    console.error('No se seleccionó ningún archivo.');
    return;
  }

  // Validar extensión (opcional pero recomendable)
  const nombre = archivo.name.toLowerCase();
  if (!nombre.endsWith('.geojson') && !nombre.endsWith('.json')) {
    console.warn('⚠️ El archivo no parece ser un GeoJSON.');
  }

  const lector = new FileReader();

  lector.onload = (e) => {
    try {
      const contenido = e.target.result;
      const objeto = JSON.parse(contenido);

      // Validación mínima GeoJSON
      if (!objeto.type) {
        console.error('❌ El archivo no contiene la propiedad "type" típica de GeoJSON.');
        return;
      }

      if (objeto.type === 'FeatureCollection' && !Array.isArray(objeto.features)) {
        console.error('❌ El GeoJSON no contiene el array "features".');
        return;
      }

      // Guardar en localStorage
      localStorage.setItem(nombreItem, JSON.stringify(objeto));
      //console.log(`✅ GeoJSON importado y guardado como "${nombreItem}".`);

      // Ejecutar callback con los datos
      if (typeof onImportado === 'function') {
        onImportado(objeto);
      }

    } catch (error) {
      console.error('❌ Error al leer o parsear el archivo GeoJSON:', error);
    }
  };

  lector.readAsText(archivo);
}