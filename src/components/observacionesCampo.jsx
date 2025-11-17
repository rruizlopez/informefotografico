import React, { useState } from "react";
import styled from "styled-components";
import { guardarEnLocalStorage } from "../utils/localStorage";

/* Colors (puedes parametrizar via props si querés) */
const bg = '#2c3e50'
const primary = '#34495e'
const accent = '#e74c3c'
const surface = '#ecf0f1'
const surfaceInner = '#ffffff'
const text = '#2c3e50'


const Panel = styled.div`
  background: ${surfaceInner};
  border: 3px solid ${primary};
  border-radius: 4px;
  overflow: hidden;
  display:flex;
  flex-direction:column;
`
const PanelHeader = styled.h3`
  font-size: 1.2rem;
  color: #333;
  margin-bottom: 10px;
`;

const ObservationsContent = styled.div`
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px;
  min-height: 60px;
`;

const SaveButton = styled.button`
  background: #007bff;
  color: white;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  padding: 10px 14px;
  cursor: pointer;
  transition: background 0.2s;
  margin-bottom: 10px;

  &:hover {
    background: #0056b3;
  }

  &:active {
    transform: scale(0.97);
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  margin-bottom: 10px;
  border-radius: 6px;
  border: 1px solid #ccc;
`;

export default function ObservacionesCampo({ latitude, longitude, nombre, setSpots }) {
  const [descripcion, setDescripcion] = useState("");

  const handleInformacion = () => {
    if (!descripcion.trim()) return alert("Por favor ingrese una descripción.");
    if (latitude == undefined || longitude == undefined) {
      return alert('Debe seleccionar un lugar a agregar')
    }



    const data = {
      key: crypto.randomUUID(),
      latitude,
      longitude,
      foto: nombre,
      descripcion
    };

    setSpots((prev) => [...prev, data]);


    //guardarEnLocalStorage(data)


    //console.log("Datos guardados:", data);
  };

  return (
    <Panel>
      <SaveButton onClick={handleInformacion}>Guardar datos</SaveButton>
      <Input
        type="text"
        placeholder="Ingrese descripción del punto..."
        value={descripcion}
        onChange={(e) => setDescripcion(e.target.value)}
      />
      {/* <ObservationsContent>{comments}</ObservationsContent> */}
    </Panel>
  );
}