import React, { useState, useEffect } from "react";

/*
function LocalStorageExample() {
  const [items, setItems] = useState([]);

  // Cargar los datos guardados al iniciar
  useEffect(() => {
    const saved = localStorage.getItem("misDatos");
    if (saved) {
      setItems(JSON.parse(saved));
    }
  }, []);

  // Guardar en localStorage


  // Borrar todo
  const borrarDatos = () => {
    localStorage.removeItem("misDatos");
    setItems([]);
  };
}
*/


export async function leerLocalStorage() {

  console.log('estoy en el localstorage')

  const saved = localStorage.getItem("items");
  if (saved) {
    await setItem(JSON.parse(saved));
    console.log('los datos locales son: '+JSON.stringify(items))
    return items
  }

}

export async function guardarEnLocalStorage(datos) {
   // Leer los datos previos
  const prevData = JSON.parse(localStorage.getItem("items")) || [];

  // Agregar el nuevo item
  const updatedData = [...prevData, datos];

  // Guardar el array completo actualizado
  localStorage.setItem("items", JSON.stringify(updatedData));

};

