import { useEffect, useState } from "react";
import { headersConToken, url_back, usar_back } from "../config";

//ESTA ES UNA TABLA DE EJEMPLO, MERAMENTE PARA VER EL RESULTADO
const productosIniciales = [
  {
    codProducto: "AAA-001",
    descripcion: "Descripcion producto uno",
    precio: 1000,
    stockActual: 10,
    stockMinimo: 5,
  },
  {
    codProducto: "BBB-002",
    descripcion: "Descripcion producto dos",
    precio: 2000,
    stockActual: 10,
    stockMinimo: 5,
  },
  {
    codProducto: "CCC-003",
    descripcion: "Descripcion producto tres",
    precio: 3000,
    stockActual: 4,
    stockMinimo: 5,
  },
  {
    codProducto: "DDD-004",
    descripcion: "Descripcion producto cuatro",
    precio: 4000,
    stockActual: 10,
    stockMinimo: 5,
  },
  {
    codProducto: "EEE-005",
    descripcion: "Descripcion producto cinco",
    precio: 5000,
    stockActual: 4,
    stockMinimo: 5,
  },
];

//para el boton agregar:

const formularioVacio = {
  codProducto: "",
  descripcion: "",
  precio: "",
  stockActual: "",
  stockMinimo: "",
};
//los campos son los del backend, para la conexion futura
// si  el usar_back esta en false, se usa la lista de ejemplo
function Productos() {
  const [productos, setProductos] = useState(
    usar_back ? [] : productosIniciales,
  );
  //para boton agregaer:
  const [form, setForm] = useState(formularioVacio);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!usar_back) return;

    async function cargar() {
      try {
        const respuesta = await fetch(url_back + "/api/productos", {
          headers: headersConToken(),
        });
        if (!respuesta.ok) {
          setError("no se pudieron cargar los productos");
          return;
        }
        const datos = await respuesta.json();
        setProductos(datos);
      } catch {
        setError("No se puede conectar al servidor");
      }
    }
    cargar();
  }, []);

  function editar(producto) {
    setForm(producto);
    setEditando(producto.codProducto);
    setError("");
  }
  //para cancelar edicion
  function cancelar() {
    setForm(formularioVacio);
    setEditando(null);
    setError("");
  }
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  //envio de formiulario, unos if, para evitar erroes
  async function handleSubmit(e) {
    e.preventDefault();

    if (
      form.codProducto.trim() === "" ||
      form.descripcion.trim() === "" ||
      form.precio === "" ||
      form.stockActual === "" ||
      form.stockMinimo === ""
    ) {
      setError("Debe completar todos los campos");
      return;
    }

    const producto = {
      ...form,
      precio: Number(form.precio),
      stockActual: Number(form.stockActual),
      stockMinimo: Number(form.stockMinimo),
    };

    try {
      if (editando) {
        //EDICION
        if (usar_back) {
          const respuesta = await fetch(
            url_back + "/api/productos/" + editando,
            {
              method: "PUT",
              headers: headersConToken(),
              body: JSON.stringify(producto),
            },
          );
          if (!respuesta.ok) {
            setError("no se puede modificar el producto");
            return;
          }
        }
        setProductos(
          productos.map((p) => (p.codProducto === editando ? producto : p)),
        );

        //AGREGAR
      } else {
        if (productos.some((p) => p.codProducto === form.codProducto)) {
          setError("ya existe un producto con este codigo");
          return;
        }
        if (usar_back) {
          const respuesta = await fetch(url_back + "/api/productos", {
            method: "POST",
            headers: headersConToken(),
            body: JSON.stringify(producto),
          });
          if (!respuesta.ok) {
            setError("no se pudo agregar el producto");
            return;
          }
        }
        setProductos([...productos, producto]);
      }

      setForm(formularioVacio);
      setEditando(null);
      setError("");
    } catch {
      setError("no se puede conecar al servidor");
    }
  }

  //eliminaer
  async function eliminar(codProducto) {
    if (
      !window.confirm(
        "seguro que quiere eliminar este producto " + codProducto + "?",
      )
    ) {
      return;
    }
    try {
      if (usar_back) {
        const respuesta = await fetch(
          url_back + "/api/productos/" + codProducto,
          {
            method: "DELETE",
            headers: headersConToken(),
          },
        );
        if (!respuesta.ok) {
          setError("No se pudo eliminar el producto");
          return;
        }
      }
      setProductos(productos.filter((p) => p.codProducto !== codProducto));
      if (editando === codProducto) {
        cancelar();
      }
    } catch {
      setError("no se puede conectar al servidor");
    }
  }

  const productosFiltrados = productos.filter(
    (p) =>
      p.codProducto.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(busqueda.toLowerCase()),
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Mantenedor de products</h1>

      {/* agregar producto y deitar*/}
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 mb-2">
        <input
          name="codProducto"
          placeholder="Codigo"
          className="border p-2"
          value={form.codProducto}
          onChange={handleChange}
          disabled={editando !== null}
        />
        <input
          name="descripcion"
          placeholder="Descripcion"
          className="border p-2"
          value={form.descripcion}
          onChange={handleChange}
        />
        <input
          name="precio"
          placeholder="precio"
          type="Number"
          className="border p-2"
          value={form.precio}
          onChange={handleChange}
        />
        <input
          name="stockActual"
          placeholder="stock actual"
          type="Number"
          className="border p-2"
          value={form.stockActual}
          onChange={handleChange}
        />
        <input
          name="stockMinimo"
          placeholder="Stock minimo"
          type="Number"
          className="border p-2"
          value={form.stockMinimo}
          onChange={handleChange}
        />
        <button type="submit" className="border px-4 hover:bg-gray-200 ">
          {editando ? "guardar cambios" : "agregar"}
        </button>
        {editando && (
          <button
            type="button"
            onClick={cancelar}
            className="border px-4 hover:bg-gray-200"
          >
            cancelar
          </button>
        )}
      </form>
      {error && <p className="text-red-600 mb-2">{error}</p>}

      {/*el buscador */}
      <input
        placeholder="buscar por codigo o descripcion"
        className="border p-2 mb-2 w-80"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <table className="w-full border">
        <thead className="text-left border-b">
          <tr>
            <th className="p-2">Codigo</th>
            <th className="p-2">Descripcioon</th>
            <th className="p-2">Precio</th>
            <th className="p-2">Stock actual</th>
            <th className="p-2">Stock minimo</th>
            <th className="p-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productosFiltrados.map((p) => (
            <tr key={p.codProducto} className="border-t">
              <td className="p-2">{p.codProducto}</td>
              <td className="p-2">{p.descripcion}</td>
              <td className="p-2">{p.precio.toLocaleString("es-CL")}</td>
              <td className="p-2">{p.stockActual}</td>
              <td className="p-2">{p.stockMinimo}</td>
              <td className="p-2">
                <button
                  onClick={() => editar(p)}
                  className="border px-2 mr-2 hover:bg-gray-200"
                >
                  Editar
                </button>
                <button
                  onClick={() => eliminar(p.codProducto)}
                  className="border px-2 hover:bg-gray-200"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {productosFiltrados.length === 0 && (
            <tr>
              <td colSpan="6" className="p-2">
                no hay productos
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
export default Productos;
