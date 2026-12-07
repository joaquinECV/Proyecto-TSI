import { useMemo, useState } from "react";
import { Outlet, Link, useNavigate, Navigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { SPRING_LAYOUT } from "../lib/utils";
import { RolUsuario, UsuarioSesion } from "../types/auth";
import {
  Store,
  PackageSearch,
  PackageMinus,
  Box,
  Users,
  LogOut,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Menu as MenuIcon,
  X,
  Palette,
  RotateCcwClock
} from "lucide-react";

type MenuItem = {
  nombre: string;
  ruta: string;
  icono: React.ElementType;
  roles: RolUsuario[];
};

type MenuSection = {
  titulo: string;
  items: MenuItem[];
};

const TODOS_LOS_ROLES: RolUsuario[] = [
  "ROLE_GERENTE",
  "ROLE_JEFE_BODEGA",
  "ROLE_OPERARIO_BODEGA",
  "ROLE_VENDEDOR",
];

const menu: MenuSection[] = [
  {
    titulo: "Ventas",
    items: [
      {
        nombre: "Punto de Venta",
        ruta: "/ventas",
        icono: Store,
        roles: ["ROLE_GERENTE", "ROLE_VENDEDOR"],
      },
      {
        nombre: "Pedidos",
        ruta: "/ventas/pedidos",
        icono: Palette,
        roles: TODOS_LOS_ROLES,
      },
      {
        nombre: "Historial de Ventas",
        ruta: "/ventas/historial",
        icono: RotateCcwClock,
        roles: ["ROLE_GERENTE", "ROLE_JEFE_BODEGA", "ROLE_VENDEDOR"],
      },
    ],
  },
  {
    titulo: "Bodega Logística",
    items: [
      {
        nombre: "Despacho",
        ruta: "/bodega/despacho",
        icono: PackageSearch,
        roles: ["ROLE_GERENTE", "ROLE_JEFE_BODEGA", "ROLE_OPERARIO_BODEGA"],
      },
      {
        nombre: "Ajuste de Inventario",
        ruta: "/bodega/mermas",
        icono: PackageMinus,
        roles: ["ROLE_GERENTE", "ROLE_JEFE_BODEGA", "ROLE_OPERARIO_BODEGA"],
      },
      {
        nombre: "Catálogo de Productos",
        ruta: "/productos",
        icono: Box,
        roles: TODOS_LOS_ROLES,
      },
      {
        nombre: "Historial de Movimientos",
        ruta: "/productos/movimientos",
        icono: RotateCcwClock,
        roles: ["ROLE_GERENTE", "ROLE_JEFE_BODEGA", "ROLE_OPERARIO_BODEGA"],
      },
    ],
  },
  {
    titulo: "Administración",
    items: [
      {
        nombre: "Control de Usuarios",
        ruta: "/usuarios",
        icono: Users,
        roles: ["ROLE_GERENTE"],
      },
    ],
  },
];

const formatearNombreRol = (rol?: string): string => {
  switch (rol) {
    case "ROLE_GERENTE":
      return "Gerente";
    case "ROLE_JEFE_BODEGA":
      return "Jefe de Bodega";
    case "ROLE_OPERARIO_BODEGA":
      return "Operario de Bodega";
    case "ROLE_VENDEDOR":
      return "Vendedor";
    default:
      return "Usuario";
  }
};

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const usuarioGuardado = localStorage.getItem("usuario");
  let usuario: Partial<UsuarioSesion> = { nombreCompleto: "Usuario" };
  if (usuarioGuardado) {
    try {
      usuario = JSON.parse(usuarioGuardado);
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
    }
  }
  const menuFiltrado = useMemo(() => {
    const rolActual = usuario.rol;
    if (!rolActual) return [];
    return menu
      .map((seccion) => ({
        ...seccion,
        items: seccion.items.filter((item) => item.roles.includes(rolActual)),
      }))
      .filter((seccion) => seccion.items.length > 0);
  }, [usuario.rol]);

  function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login");
  }

  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen h-[100dvh] overflow-hidden bg-slate-50 font-sans">
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        transition={SPRING_LAYOUT}
        className="relative z-10 hidden h-full shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white shadow-sm md:flex"
      >
        <div className={`flex h-10 mt-2 shrink-0 items-center px-3 ${sidebarOpen ? "justify-end" : "justify-center"}`}>
          <button
            type="button"
            aria-label={sidebarOpen ? "Contraer menú" : "Expandir menú"}
            title={sidebarOpen ? "Contraer menú" : "Expandir menú"}
            onClick={() => setSidebarOpen((open) => !open)}
            className="inline-flex shrink-0 items-center justify-center rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            {sidebarOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
          </button>
        </div>

        <div className="relative grid h-24 shrink-0 place-items-center border-b border-slate-100 mb-2">
          <motion.img
            src="/gammacolor.png"
            alt="Logo Pinturas Gamma Color"
            aria-hidden={!sidebarOpen}
            initial={false}
            animate={{ opacity: sidebarOpen ? 1 : 0, scale: sidebarOpen ? 1 : 0.8 }}
            transition={{ duration: 0.3 }}
            className="col-start-1 row-start-1 block h-auto w-48 object-contain"
          />
          <motion.img
            src="/Logo-sm-gammacolor.svg"
            alt=""
            aria-hidden="true"
            initial={false}
            animate={{ opacity: sidebarOpen ? 0 : 1, scale: sidebarOpen ? 0.8 : 1 }}
            transition={{ duration: 0.3 }}
            className="col-start-1 row-start-1 block h-auto w-18 object-contain"
          />
        </div>

        <nav className="flex-1 overflow-y-auto space-y-2 px-3 py-2">
          <div>
            <Link to="/menu" title={!sidebarOpen ? "Inicio" : undefined} className="relative block group">
              {location.pathname === "/menu" && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute inset-0 bg-blue-600 rounded-lg shadow-md"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div
                className={`relative flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors duration-200 ${sidebarOpen ? "px-3" : "justify-center px-0"} ${
                  location.pathname === "/menu"
                    ? "text-white"
                    : "text-slate-600 hover:text-blue-700 hover:bg-blue-50"
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  <LayoutDashboard className={`h-4 w-4 ${location.pathname === "/menu" ? "text-white" : "text-slate-400 group-hover:text-blue-600"}`} />
                </span>

                <AnimatePresence initial={false}>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0, marginLeft: 0 }}
                      animate={{ opacity: 1, width: "auto", marginLeft: 12 }}
                      exit={{ opacity: 0, width: 0, marginLeft: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      Inicio
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </Link>
          </div>

          {menuFiltrado.map((seccion) => (
            <div key={seccion.titulo}>
              {sidebarOpen ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap"
                >
                  {seccion.titulo}
                </motion.p>
              ) : (
                <div className="mb-2 flex h-4 items-center justify-center" aria-hidden="true">
                  <span className="h-px w-8 bg-slate-200" />
                </div>
              )}

              <div className="space-y-1">
                {seccion.items.map((item) => {
                  const isActive = location.pathname === item.ruta;
                  const Icono = item.icono;

                  return (
                    <Link key={item.nombre} to={item.ruta} title={!sidebarOpen ? item.nombre : undefined} className="relative block group">
                      {isActive && (
                        <motion.div
                          layoutId="active-tab"
                          className="absolute inset-0 bg-blue-600 rounded-lg shadow-md"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}

                      <div
                        className={`relative flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors duration-200 ${sidebarOpen ? "px-3" : "justify-center px-0"} ${
                          isActive
                            ? "text-white"
                            : "text-slate-600 hover:text-blue-700 hover:bg-blue-50"
                        }`}
                      >
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                          <Icono className={`h-4 w-4 transition-colors ${isActive ? "text-white" : "text-slate-400 group-hover:text-blue-600"}`} />
                        </span>

                        <AnimatePresence initial={false}>
                          {sidebarOpen && (
                            <motion.span
                              initial={{ opacity: 0, width: 0, marginLeft: 0 }}
                              animate={{ opacity: 1, width: "auto", marginLeft: 12 }}
                              exit={{ opacity: 0, width: 0, marginLeft: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden whitespace-nowrap"
                            >
                              {item.nombre}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className={`flex flex-col border-t border-slate-100 ${sidebarOpen ? "p-4" : "p-2"}`}>
          <div className={`mb-4 flex items-center gap-3 ${sidebarOpen ? "px-2" : "justify-center"}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold shadow-inner">
              {(usuario.nombreCompleto || "U").charAt(0).toUpperCase()}
            </div>
            <AnimatePresence initial={false}>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col overflow-hidden whitespace-nowrap"
                >
                  <span className="text-sm font-bold text-slate-700 truncate">{usuario.nombreCompleto}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider truncate">
                    {formatearNombreRol(usuario.rol)}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={cerrarSesion}
            title={!sidebarOpen ? "Cerrar Sesión" : undefined}
            aria-label="Cerrar Sesión"
            className={`flex items-center justify-center rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 ${sidebarOpen ? "w-full px-4" : "w-full px-0"}`}
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center">
              <LogOut className="h-5 w-5" />
            </span>
            <AnimatePresence initial={false}>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, width: 0, marginLeft: 0 }}
                  animate={{ opacity: 1, width: "auto", marginLeft: 8 }}
                  exit={{ opacity: 0, width: 0, marginLeft: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  Cerrar Sesión
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.aside>
      <main className="relative flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-4 md:p-6">
        <header className="mb-3 flex shrink-0 items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm md:hidden">
          <button
            type="button"
            aria-label="Abrir menú de navegación"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <img
            src="/gammacolor.png"
            alt="Pinturas Gamma Color"
            className="h-9 w-auto max-w-[65%] object-contain"
          />
          <span className="w-10" aria-hidden="true" />
        </header>
        <div className="min-h-0 min-w-0 flex-1">
          <Outlet context={{ sidebarOpen }} />
        </div>
      </main>
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Cerrar menú de navegación"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-slate-950/40"
          />
          <aside
            aria-label="Navegación principal"
            className="relative flex h-full max-h-[100dvh] w-[min(85vw,20rem)] flex-col bg-white shadow-2xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-4">
              <img
                src="/gammacolor.png"
                alt="Pinturas Gamma Color"
                className="h-10 w-auto max-w-[75%] object-contain"
              />
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
              <Link
                to="/menu"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                  location.pathname === "/menu"
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                <LayoutDashboard className="h-5 w-5 shrink-0" />
                Inicio
              </Link>
              {menuFiltrado.map((seccion) => (
                <section key={seccion.titulo}>
                  <h2 className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    {seccion.titulo}
                  </h2>
                  <div className="space-y-1">
                    {seccion.items.map((item) => {
                      const Icono = item.icono;
                      const isActive = location.pathname === item.ruta;
                      return (
                        <Link
                          key={item.nombre}
                          to={item.ruta}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                            isActive
                              ? "bg-blue-600 text-white"
                              : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                          }`}
                        >
                          <Icono className="h-5 w-5 shrink-0" />
                          {item.nombre}
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </nav>
            <div className="shrink-0 border-t border-slate-100 p-4">
              <p className="mb-3 truncate text-sm font-semibold text-slate-700">
                {usuario.nombreCompleto}
              </p>
              <button
                type="button"
                onClick={cerrarSesion}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Cerrar Sesión
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}