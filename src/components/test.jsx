import { usePDF } from 'react-to-pdf';
import InformePrint from './InformePrint';

export const Test = ({fotos}) => {
   const { toPDF, targetRef } = usePDF({filename: 'page.pdf'});
   return (
      <div>
         <button onClick={() => toPDF()}>Download PDF</button>
         <div ref={targetRef} style={{color: "red"}}>
            Content to be generated to PDF  
            <InformePrint datos={fotos[0]}/>
         </div>
      </div>
   )
}