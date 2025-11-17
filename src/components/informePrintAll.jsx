import React from "react";

import generatePDF, { Resolution, Margin } from 'react-to-pdf';

import InformePrint from "./InformePrint";

export default function InformePrintAll({ fotos, index }) {
  //const { toPDF, targetRef } = usePDF({ filename: 'page.pdf' });

  const options = {
    // default is `save`

    page: {
      // margin is in MM, default is Margin.NONE = 0
      //margin: Margin.SMALL,
      // default is 'A4'
      format: 'A4',
      // default is 'portrait'
      orientation: 'landscape',
    },
    canvas: {
      // default is 'image/jpeg' for better size performance
      mimeType: 'image/png',
      qualityRatio: 10
    },
    // Customize any value passed to the jsPDF instance and html2canvas
    // function. You probably will not need this and things can break, 
    // so use with caution.
    overrides: {
      // see https://artskydj.github.io/jsPDF/docs/jsPDF.html for more options
      pdf: {
        compress: true
      },
      // see https://html2canvas.hertzen.com/configuration for more options
      canvas: {
        useCORS: true
      }
    },
  };

  const getTargetElement = () => document.getElementById('content-id');


  return (
    <>
      <button onClick={() => generatePDF(getTargetElement, options)}>Download PDF</button>

      <div id="content-id" style={{ width: "297mm", padding: 0, margin: 0 }}>
        <div
          style={{
            pageBreakAfter: 'always',
            width: "297mm",
            height: "210mm",

          }}
        >
          <InformePrint datos={fotos[index]} />
        </div>
      </div>


      {/*<div id="content-id" style={{ width: "297mm", padding: 0, margin: 0  }}>
        {fotos.map((foto, index) => (
          <div
            key={index}
            style={{
              pageBreakAfter: 'always',
              breakAfter: 'page',
              width: "297mm",
              height: "210mm",
              display: 'block',
              position: 'relative'

            }}
          >
            <InformePrint datos={foto} />
          </div>
        ))}
      </div>*/}
    </>
  );
}

