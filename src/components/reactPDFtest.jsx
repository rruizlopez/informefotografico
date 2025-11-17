import { PDFDownloadLink, Document, Page, Text } from '@react-pdf/renderer';

export function MyPDF() {
  return (
    <PDFDownloadLink
      document={
        <Document>
          <Page>
            <Text>Hola PDF!</Text>
          </Page>
        </Document>
      }
      fileName="archivo.pdf"
    >
      {({ loading }) => loading ? 'Generando...' : 'Descargar PDF'}
    </PDFDownloadLink>
  );
}