// BotonImprimir.jsx
import React, { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import InformePrintAll from "./InformePrintAll";

const BotonImprimir = ({ fotos }) => {
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({
    content: () => printRef.current,   // ⚠️ obligatorio
    documentTitle: "informes-fotograficos",
    removeAfterPrint: false,
  });

  return (
    <>
      <button onClick={handlePrint}>Imprimir PDF Completo</button>

      {/*
        Contenedor oculto: el componente debe estar montado en el DOM
        para que react-to-print lo pueda imprimir.
      */}
      <div style={{ display: "none" }}>
        <div ref={printRef}>
          <h1>Hola hola hola</h1>
        </div>
        <InformePrintAll  fotos={fotos} />
      </div>
    </>
  );
};

export default BotonImprimir;
