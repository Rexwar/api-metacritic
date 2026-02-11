![Node.js](https://img.shields.io/badge/Node.js-v16+-green)
![License](https://img.shields.io/badge/license-MIT-blue)
![Status](https://img.shields.io/badge/status-active-success)

# 🎮 Metacritic Games API

API REST no oficial para obtener información de videojuegos desde Metacritic mediante web scraping.

> ⚠️ **Nota**: Esta API es solo para propósitos educativos. Metacritic tiene una API oficial para uso comercial.

## ✨ Características

- 📊 Obtiene los mejores juegos rankeados por Metascore
- 🖼️ Proxy de imágenes integrado (evita problemas de CORS)
- ⚡ Sistema de caché para optimizar rendimiento
- 📄 Paginación automática
- 🔄 Información actualizada en tiempo real

## 📦 Datos que retorna

Cada juego incluye:
- ID único
- Título y slug
- Puntuación de críticos (Metascore)
- Puntuación de usuarios
- Fecha de lanzamiento
- Descripción
- Géneros
- Rating (E, T, M, etc.)
- URL de imagen

## 🚀 Instalación

### Requisitos previos
- Node.js v16 o superior
- npm o yarn

### Pasos

1. **Clona el repositorio**
```bash
git clone https://github.com/TU_USUARIO/metacritic-api.git
cd metacritic-api
```

2. **Instala las dependencias**
```bash
npm install
```

3. **Inicia el servidor**
```bash
npm start
```

El servidor estará disponible en `http://localhost:3000`

## 📚 Endpoints

### 1. Obtener top juegos
```http
GET /api/metacritic/top?page=1
```

**Parámetros de consulta:**
- `page` (opcional): Número de página (default: 1)

**Respuesta exitosa:**
```json
{
  "success": true,
  "page": 1,
  "total": 14063,
  "limit": 24,
  "items": [
    {
      "id": 1300001290,
      "title": "The Legend of Zelda: Ocarina of Time",
      "slug": "the-legend-of-zelda-ocarina-of-time",
      "releaseDate": "1998-11-23",
      "criticScore": 99,
      "criticReviewCount": 22,
      "userScore": 9.1,
      "description": "As a young boy, Link is tricked...",
      "rating": "E",
      "genres": ["Open-World Action"],
      "platforms": [],
      "imageUrl": "/provider/6/3/6-1-4763-13.jpg"
    }
  ]
}
```

### 2. Proxy de imágenes
```http
GET /api/image/:path
```

**Ejemplo:**
```
GET /api/image/provider/6/3/6-1-4763-13.jpg
```

**Respuesta:** Imagen binaria con headers de caché

### 3. Health check
```http
GET /api/health
```

**Respuesta:**
```json
{
  "status": "ok",
  "cache": "active"
}
```

### 4. Limpiar caché
```http
GET /api/cache/clear
```

**Respuesta:**
```json
{
  "message": "Cache limpiado"
}
```

## 💻 Uso en Frontend

### JavaScript Vanilla
```javascript
// Obtener juegos
fetch('http://localhost:3000/api/metacritic/top?page=1')
  .then(res => res.json())
  .then(data => {
    data.items.forEach(game => {
      console.log(game.title, game.criticScore);
    });
  });

// Mostrar imagen
const imageUrl = `http://localhost:3000/api/image${game.imageUrl}`;
```

### React
```jsx
import { useEffect, useState } from 'react';

function App() {
  const [games, setGames] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/metacritic/top')
      .then(res => res.json())
      .then(data => setGames(data.items));
  }, []);

  return (
    <div>
      {games.map(game => (
        <div key={game.id}>
          <img 
            src={`http://localhost:3000/api/image${game.imageUrl}`} 
            alt={game.title} 
          />
          <h3>{game.title}</h3>
          <p>Score: {game.criticScore}</p>
        </div>
      ))}
    </div>
  );
}
```

### Fetch con async/await
```javascript
async function getTopGames(page = 1) {
  const response = await fetch(`http://localhost:3000/api/metacritic/top?page=${page}`);
  const data = await response.json();
  return data.items;
}

// Uso
const games = await getTopGames(1);
```

## 🔧 Configuración

### Variables de entorno (opcional)

Crea un archivo `.env`:
```env
PORT=3000
CACHE_TTL=900000
```

### Cambiar puerto
```javascript
// En server.js
const PORT = process.env.PORT || 3000;
```

## 🐳 Docker (opcional)
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

**Ejecutar:**
```bash
docker build -t metacritic-api .
docker run -p 3000:3000 metacritic-api
```

## ⚙️ Tecnologías utilizadas

- **Node.js** - Runtime de JavaScript
- **Express** - Framework web
- **Playwright** - Web scraping y automatización
- **node-fetch** - Cliente HTTP para el proxy de imágenes
- **cors** - Manejo de CORS para frontends

## 📊 Rendimiento

- **Caché:** 15 minutos por página
- **Timeout:** 30 segundos máximo por request
- **Imágenes:** Cacheadas por 24 horas

## 🛠️ Desarrollo
```bash
# Modo desarrollo con auto-reload
npm install -g nodemon
nodemon server.js

# Limpiar caché manualmente
curl http://localhost:3000/api/cache/clear
```

## 🚨 Problemas comunes

### Error: "Timeout 60000ms exceeded"
**Solución:** La página tarda mucho en cargar. El timeout está configurado a 30s, si persiste revisa tu conexión.

### Las imágenes no cargan
**Solución:** Usa siempre el endpoint `/api/image/:path` en lugar de URLs directas de Metacritic.

### CORS error en frontend
**Solución:** Asegúrate de que el backend tenga configurado CORS correctamente (ya incluido).

## 📝 Licencia

MIT License - Libre para uso educativo y personal.

## ⚠️ Disclaimer

Esta API hace web scraping de Metacritic y es solo para propósitos educativos. No está afiliada ni respaldada por Metacritic. Para uso en producción, considera usar la API oficial de Metacritic o contactar con ellos para obtener permisos.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/mejora`)
3. Commit tus cambios (`git commit -m 'Agrega nueva feature'`)
4. Push a la rama (`git push origin feature/mejora`)
5. Abre un Pull Request

## 📧 Contacto

Si tienes preguntas o sugerencias, abre un issue en GitHub.

---

⭐ Si te resultó útil, dale una estrella al repositorio!