import { Outlet, Link, useNavigate, Navigate, useLocation } from "react-router";
import { motion } from "motion/react";
import {
  Store,
  PackageSearch,
  PackageMinus,
  Box,
  Users,
  LogOut,
  LayoutDashboard
} from "lucide-react";

type MenuItem = {
  nombre: string;
  ruta: string;
  icono: React.ElementType;
};

type MenuSection = {
  titulo: string;
  items: MenuItem[];
};

const menu: MenuSection[] = [
  {
    titulo: "Ventas",
    items: [
      { nombre: "Punto de Venta", ruta: "/ventas", icono: Store },
    ],
  },
  {
    titulo: "Bodega Logística",
    items: [
      { nombre: "Despachar Orden", ruta: "/bodega/despacho", icono: PackageSearch },
      { nombre: "Registrar Merma", ruta: "/bodega/mermas", icono: PackageMinus },
    ],
  },
  {
    titulo: "Administración",
    items: [
      { nombre: "Catálogo de Productos", ruta: "/productos", icono: Box },
      { nombre: "Control de Usuarios", ruta: "/usuarios", icono: Users },
    ],
  },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation(); 

  function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login");
  }

  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="h-screen flex bg-slate-50 overflow-hidden font-sans">
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-64 flex flex-col bg-white border-r border-slate-200 shadow-sm z-10"
      >
        {/* Cabecera / Logo */}
        <div className="p-6 border-b border-slate-100 flex flex-col items-center justify-center">
          <h2 className="text-3xl font-black tracking-tighter">
            <img src="/gammacolor.png" alt="Logo Pinturas Gamma Color" className="block w-60 h-auto mx-auto object-contain" />
          </h2>
          <p className="text-[10px] text-slate-500 font-bold tracking-widest mt-1 uppercase">
            Excelencia y Calidad
          </p>
        </div>

        {/* Navegación */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          
          <div>
            <Link to="/menu" className="relative block group">
              {location.pathname === "/menu" && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute inset-0 bg-blue-600 rounded-lg shadow-md"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                location.pathname === "/menu" 
                ? "text-white" 
                : "text-slate-600 hover:text-blue-700 hover:bg-blue-50"
              }`}>
                <LayoutDashboard className={`w-5 h-5 ${location.pathname === "/menu" ? "text-white" : "text-slate-400 group-hover:text-blue-600"}`} />
                Inicio
              </div>
            </Link>
          </div>
          {menu.map((seccion) => (
            <div key={seccion.titulo}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">
                {seccion.titulo}
              </p>
              <div className="space-y-1">
                {seccion.items.map((item) => {
                  const isActive = location.pathname.startsWith(item.ruta);
                  const Icono = item.icono;

                  return (
                    <Link key={item.nombre} to={item.ruta} className="relative block group">
                      {isActive && (
                        <motion.div
                          layoutId="active-tab"
                          className="absolute inset-0 bg-blue-600 rounded-lg shadow-md"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}
                      
                      <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                        isActive 
                        ? "text-white" 
                        : "text-slate-600 hover:text-blue-700 hover:bg-blue-50"
                      }`}>
                        <Icono className={`w-5 h-5 transition-colors ${isActive ? "text-white" : "text-slate-400 group-hover:text-blue-600"}`} />
                        {item.nombre}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={cerrarSesion}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white text-slate-600 text-sm font-semibold rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-200 shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </motion.button>
        </div>
      </motion.aside>
      <main className="flex-1 min-w-0 min-h-0 overflow-hidden p-8">
        <Outlet />
      </main>
    </div>
  );
}