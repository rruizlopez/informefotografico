import React from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const BulkPrintButton = ({ informes }) => {
  const handleBulkPrint = async () => {
    if (!informes || informes.length === 0) {
      alert('No hay informes para imprimir');
      return;
    }

    const pdf = new jsPDF('p', 'mm', 'a4');
    for (let i = 0; i < informes.length; i++) {
      const element = document.getElementById(`informe-${i}`);
      if (!element) continue;

      // Captura del informe como imagen
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');

      // Ajuste a tamaño del PDF
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      // Agregar página si no es el último
      if (i < informes.length - 1) pdf.addPage();
    }

    pdf.save('informes.pdf');
  };

  return (
    <button
      onClick={handleBulkPrint}
      style={{
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        padding: '10px 16px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '15px',
        margin: '10px 0',
      }}
    >
      📄 Imprimir todos los informes
    </button>
  );
};

export default BulkPrintButton;
