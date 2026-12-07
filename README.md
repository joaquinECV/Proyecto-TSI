# GammaColor — Sistema Integral de Ventas, Inventario, Despacho QR y Tintometría

![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=github-actions&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

Plataforma Full-Stack diseñada para la gestión operativa de tiendas y bodegas de pintura. Integra **punto de venta (POS)**, **control de inventario y mermas**, **despacho logístico mediante lectura de códigos QR** y **gestión tintométrica de pedidos especiales** con catálogo de colores Pantone.

---

## Características principales

- **Autenticación y Control de Acceso (RBAC + JWT):** Inicio de sesión con validación de RUT chileno (dígito verificador módulo 11) y autorización granular por roles (`GERENTE`, `VENDEDOR`, `JEFE_BODEGA`, `OPERARIO_BODEGA`).
- **Punto de Venta (POS) Mixto:** Registro simultáneo de productos físicos en stock y pedidos especiales a medida (base de pintura, categoría, formato y color Pantone), con generación automática de código QR único (`hashQr`) por venta.
- **Tintometría y Pedidos Especiales:** Seguimiento en tiempo real del ciclo de preparación de colores personalizados (`PENDIENTE` → `EN_PREPARACION` → `LISTO` → `DESPACHADO`).
- **Despacho Logístico con Escáner QR:** Búsqueda por cámara (Web API `BarcodeDetector` / `jsQR`) o código manual, soportando **entregas parciales y totales** con descuento atómico de stock y trazabilidad en movimientos de bodega.
- **Inventario, Mermas y Auditoría:** Control de stock crítico, registro de entradas/salidas/mermas y bitácora histórica de movimientos.
- **Documentación Interactiva OpenAPI:** Interfaz Swagger UI disponible en `/swagger-ui/index.html`.

---

## Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 4, Spring Security, JWT (`jjwt`), Spring Data JPA, Jakarta Validation, ZXing (QR), Springdoc OpenAPI |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, `jsQR`, Lucide Icons, Motion |
| **Base de Datos** | MySQL 8.0 |
| **Infraestructura & CI** | Docker, Docker Compose, Nginx, GitHub Actions, JUnit 5 & Mockito |

---

## Arquitectura y Flujo de Estados

### Arquitectura del Sistema

```mermaid
flowchart LR
    U["Usuario (Navegador / Móvil)"] -->|"HTTPS / SPA"| FE["Frontend React + Nginx"]
    FE -->|"/api/* (JWT Bearer)"| BE["Backend Spring Boot 4"]
    BE -->|"Spring Data JPA"| DB[("MySQL 8.0")]
    BE -->|"ZXing"| QR["Generación QR"]
    BE -->|"OpenAPI 3"| SW["Swagger UI"]
```

### Flujo de Venta, Tintometría y Despacho

```mermaid
stateDiagram-v2
    [*] --> VentaPendiente: POS registra venta (P)
    VentaPendiente --> DespachoParcial: Entrega parcial en bodega (P)
    DespachoParcial --> VentaEntregada: Completa ítems restantes (E)
    VentaPendiente --> VentaEntregada: Entrega total inmediata (E)
    VentaPendiente --> VentaCancelada: Anulación y restitución de stock (C)
```

---

## Ejecución Rápida con Docker Compose

1. Clona el repositorio y configura las variables de entorno en la raíz:
   ```bash
   cp .env.example .env
   ```
2. Edita `.env` definiendo tus contraseñas de MySQL y una clave `JWT_SECRET` en Base64 (puedes generarla con `openssl rand -base64 32`).
3. Levanta todos los servicios (MySQL, Backend y Frontend):
   ```bash
   docker compose up --build
   ```
4. Accede a la aplicación:
   - **Frontend:** `http://localhost:5173`
   - **API Backend:** `http://localhost:8080/api`
   - **Swagger UI:** `http://localhost:8080/swagger-ui/index.html`

---

## Ejecución Local Manual (Desarrollo)

### Requisitos previos
- Java 21 (JDK)
- Node.js 20+ y npm
- MySQL 8.0 ejecutándose localmente

### 1. Backend
```bash
cd backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
# Edita application.properties con tu conexión MySQL y un jwt.secret en Base64
./mvnw spring-boot:run
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 3. Pruebas automatizadas
```bash
# Backend (JUnit 5 + Mockito)
cd backend && ./mvnw test

# Frontend (ESLint + Vite Build)
cd frontend && npm run lint && npm run build
```

---

## Credenciales de Demostración

Al iniciar por primera vez con la base de datos vacía, `DataSeeder` carga automáticamente un catálogo inicial, ventas de ejemplo y los siguientes usuarios ficticios de prueba:

| Rol | RUT | Nombre | Contraseña |
| :--- | :--- | :--- | :--- |
| `ROLE_GERENTE` | `11111111-1` | Camila Rojas (Gerente) | `DemoAdmin2026!` |
| `ROLE_VENDEDOR` | `22222222-2` | Mateo Silva (Vendedor) | `DemoVendedor2026!` |
| `ROLE_JEFE_BODEGA` | `33333333-3` | Sofía Vargas (Jefe de Bodega) | `DemoBodega2026!` |
| `ROLE_OPERARIO_BODEGA` | `44444444-4` | Lucas Morales (Operario de Bodega) | `DemoOperario2026!` |

---

## Capturas de Pantalla

> Espacio reservado para capturas de la aplicación en `docs/screenshots/`:
> - `docs/screenshots/login.png` — Inicio de sesión y validación de RUT
> - `docs/screenshots/pos-venta.png` — Punto de venta mixto y pedidos Pantone
> - `docs/screenshots/despacho-qr.png` — Despacho logístico con escáner QR
> - `docs/screenshots/tintometria.png` — Cola de preparación de pedidos especiales

---

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
