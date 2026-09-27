import { Outlet, Link, useNavigate, Navigate } from "react-router";
import { usar_back } from "../config";

const menu = [
  {
    titulo: "Ventas",
    items: [{ nombre: "Registrar venta" }, { nombre: "Consultar verntas" }],
  },
  {
    titulo: "Bodega",
    items: [{ nombre: "Despachar por QR" }, { nombre: "Registar merma" }],
  },
  {
    titulo: "Pedidos speciales",
    items: [{ nombre: "Pedidos pendientes" }, { nombre: "Marcar listo" }],
  },
  {
    titulo: "prodctos",
    items: [{ nombre: "Mantener productos", ruta: "/productos" }],
  },
  {
    titulo: "Inventario",
    items: [{ nombre: "Stock critico" }, { nombre: "Historial de movimiento" }],
  },
  {
    titulo: "Usuarios",
    items: [{ nombre: "Mantenedor de usuarios" }],
  },
];

function Layout() {
  //boton cerrar sesion
  const navigate = useNavigate();

  //borra la sesion guardda en el navegador
  function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login");
  }

  //I no no se hizo login, se manda al login
  if (usar_back && !localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  //Vista general del menu
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 p-4 flex flex-col border-r">
        <h2 className="text-xl font-bold mb-6">Gamma Color</h2>
        <Link to="/menu" className="block mb-7 hover:underline">
          Inicio
        </Link>
        <nav>
          {menu.map((seccion) => (
            <div key={seccion.titulo} className="mb-4">
              <p className="font-bold mb-1">{seccion.titulo}</p>

              {seccion.items.map((item) =>
                item.ruta ? (
                  <Link
                    key={item.nombre}
                    to={item.ruta}
                    className="block py-1 px-2 hover:bg-gray-200"
                  >
                    {item.nombre}
                  </Link>
                ) : (
                  <button
                    key={item.nombre}
                    className="block w-full text-left py-1 px-2 hover:bg-gray-200"
                  >
                    {item.nombre}
                  </button>
                ),
              )}
            </div>
          ))}
        </nav>

        <button
          onClick={cerrarSesion}
          className="mt-auto text-left py-2 px-2 border hover:bg-gray-200"
        >
          Cerrar sesion
        </button>
      </aside>

      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
