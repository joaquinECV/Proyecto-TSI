# GammaColor Frontend

Interfaz web desarrollada con **React 19**, **TypeScript**, **Vite** y **Tailwind CSS**.

## Scripts disponibles

```bash
npm install      # Instala las dependencias del proyecto
npm run dev      # Inicia el servidor de desarrollo en http://localhost:5173
npm run lint     # Ejecuta ESLint sobre el código fuente
npm run build    # Genera el bundle de producción en dist/
npm run preview  # Previsualiza el build de producción localmente
```

## Variables de entorno

Copia `.env.example` a `.env` si necesitas apuntar a una URL distinta del backend:

```bash
cp .env.example .env
```

Por defecto, en desarrollo Vite redirige las peticiones `/api` hacia `http://localhost:8080` mediante proxy.
