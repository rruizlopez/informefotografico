// imprimirPDF.js
import jsPDF from "jspdf";
import domtoimage from "dom-to-image-more";
import { createRoot } from "react-dom/client";
import InformePrint from "./InformePrint"; // ajustá tu ruta


// Pequeño delay para permitir render
const wait = (ms) => new Promise((res) => setTimeout(res, ms));

export const imprimirPDF = async (fotos) => {
  const pdf = new jsPDF("p", "mm", "a4");

  const container = document.getElementById("print-root");
  if (!container) {
    alert("No se encontró #print-root en el DOM");
    return;
  }

  // Crear una instancia react en ese contenedor
  const root = createRoot(container);

  for (let i = 0; i < fotos.length; i++) {
    // Limpiar contenido previo
    container.innerHTML = "";

    // Renderizar el informe con los datos actuales
    root.render(<InformePrint datos={fotos[i]} modoPDF={true} />);

    // Esperar a que React termine y Leaflet cargue sus tiles
    await wait(300);

    // Captura como imagen con DOM-TO-IMAGE
    const dataUrl = await domtoimage.toPng(container, {
      quality: 1,
      cacheBust: true,
      bgcolor: "white",
      width: container.clientWidth,
      height: container.clientHeight,
    });

    // Nueva página si no es la primera
    if (i > 0) pdf.addPage();

    // Insertar imagen en PDF
    pdf.addImage(dataUrl, "PNG", 0, 0, 210, 297);
  }

  pdf.save("informes.pdf");
};
