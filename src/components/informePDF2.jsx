// InformePDF.jsx
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 20, fontSize: 12 },
  section: { marginBottom: 12 },
  title: { fontSize: 18, marginBottom: 10, fontWeight: "bold" },
  label: { fontWeight: "bold" },
  map: { width: "100%", height: 250, marginTop: 10, border: "1px solid #333" },
  photo: { width: "50%", marginBottom: 10 }
});


export default function InformePDF2({ datos, mapImg }) {

  console.log(mapImg)

  return (
    <Document >
      <Page size="A4" style={styles.page} orientation="landscape">
        
        <View style={styles.section}>
          <Text style={styles.title}>Informe Fotográfico</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Nombre:</Text>
          <Text>{datos.nombre}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Coordenadas:</Text>
          <Text>Lat: {datos.latitude}</Text>
          <Text>Lon: {datos.longitude}</Text>
        </View>

        {datos.url && (
          <Image src={datos.url} style={styles.photo} />
        )}

        {mapImg && (
          <View style={styles.map}>
            <Text style={{ marginBottom: 4, fontWeight: "bold" }}>Ubicación Geográfica (Mapa + GeoJSON)</Text>
            <Image src={mapImg} style={styles.map} />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>Observaciones:</Text>
          <Text>{datos.comments || "Sin observaciones"}</Text>
        </View>

      </Page>
    </Document>
  );
}
