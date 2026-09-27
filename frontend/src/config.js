//ESTO SOLO SIRVE PARA IR MODIFICANDO SIN NECESIDAD DE BACKEND

//SI ES FALSE, FUNCIONA SIN BACKEND
//SI ES TRUE, FUNCIONA CON BACKEND

export const usar_back = false;

//LA DIRECCION DEL BACKEND
//puse 8080 xq es el estandar

export const url_back = "http://localhost:8080";

export function headersConToken() {
  return {
    "Content-Type": "Application/json",
    Authorization: "Bearer " + localStorage.getItem("token"),
  };
}
