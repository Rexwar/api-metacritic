import express from "express";
import { chromium } from "playwright";
import fs from "fs";

const app = express();
const PORT = 3000;

/* ================= CACHE ================= */
let cacheData = null;
let cacheTimestamp = 0;
const TTL = 15 * 60 * 1000; // 15 minutos
/* ========================================= */

export async function scrapeMetacritic(pageNumber = 1) {
  console.log("🟡 Lanzando navegador...");

  const browser = await chromium.launch({
    headless: true, // Cambiar a true para producción
  });

  const page = await browser.newPage();

  await page.setExtraHTTPHeaders({
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
  });

  const url = `https://www.metacritic.com/browse/game/?page=${pageNumber}`;
  console.log("🟡 Navegando a:", url);

  try {
    // 👇 NO esperar networkidle, solo domcontentloaded
    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    console.log("🟢 Página cargada, extrayendo datos de window.__NUXT__...");

    // 👇 EXTRAER LOS DATOS DEL OBJETO JAVASCRIPT
    const games = await page.evaluate(() => {
      try {
        // Acceder al objeto global que contiene los datos
        const nuxtData = window.__NUXT__;
        
        // Navegar por el objeto para encontrar los juegos
        const finderData = nuxtData?.state?.finder;
        
        if (!finderData || !finderData.items) {
          return { error: "No se encontraron datos en window.__NUXT__" };
        }

        // Extraer los juegos
        const items = finderData.items.map((item) => ({
          id: item.id,
          title: item.title,
          slug: item.slug,
          releaseDate: item.releaseDate,
          criticScore: item.criticScoreSummary?.score || null,
          criticReviewCount: item.criticScoreSummary?.reviewCount || 0,
          userScore: item.userScore?.score || null,
          description: item.description,
          rating: item.rating,
          genres: item.genres?.map((g) => g.name) || [],
          platforms: item.platforms || [],
          image: item.image?.bucketPath
            ? `https://www.metacritic.com${item.image.bucketPath}`
            : null,
        }));

        return {
          success: true,
          page: finderData.page,
          total: finderData.total,
          limit: finderData.limit,
          items: items,
        };
      } catch (err) {
        return { error: err.message };
      }
    });

    console.log(`✅ Datos extraídos: ${games.items?.length || 0} juegos`);

    // Guardar debug si hay error
    if (games.error) {
      const html = await page.content();
      fs.writeFileSync("error_debug.html", html);
      console.log("💾 HTML guardado en error_debug.html");
    }

    await browser.close();
    return games;
  } catch (err) {
    console.error("❌ ERROR:", err.message);

    try {
      const html = await page.content();
      fs.writeFileSync("error_debug.html", html);
      await page.screenshot({ path: "error_screenshot.png" });
      console.log("💾 Debug guardado");
    } catch (debugErr) {
      console.error("No se pudo guardar debug:", debugErr);
    }

    await browser.close();
    throw err;
  }
}

/* ================= API ENDPOINTS ================= */

app.get("/api/metacritic/top", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    console.log(`\n🚀 Request para página ${page}...\n`);

    // Verificar cache
    const cacheKey = `page_${page}`;
    const now = Date.now();
    if (cacheData?.[cacheKey] && now - cacheTimestamp < TTL) {
      console.log("📦 Devolviendo desde cache");
      return res.json({
        ...cacheData[cacheKey],
        cached: true,
        cacheAge: Math.round((now - cacheTimestamp) / 1000) + "s",
      });
    }

    const data = await scrapeMetacritic(page);

    // Guardar en cache si fue exitoso
    if (data.success) {
      if (!cacheData) cacheData = {};
      cacheData[cacheKey] = data;
      cacheTimestamp = now;
    }

    res.json(data);
  } catch (err) {
    console.error("❌ ERROR en endpoint:", err);
    res.status(500).json({
      error: err.message,
      tip: "Revisa los archivos error_debug.html y error_screenshot.png",
    });
  }
});

// Limpiar cache
app.get("/api/cache/clear", (req, res) => {
  cacheData = null;
  cacheTimestamp = 0;
  res.json({ message: "Cache limpiado" });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    cache: cacheData ? "active" : "empty",
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📍 Endpoint: http://localhost:${PORT}/api/metacritic/top`);
  console.log(`📍 Health: http://localhost:${PORT}/api/health`);
  console.log(`📍 Clear cache: http://localhost:${PORT}/api/cache/clear\n`);
});