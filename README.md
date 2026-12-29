# Giełda na Cloudflare (Workers + pliki statyczne)

    wrangler.jsonc
    src/worker.js          proxy /api/yahoo (zastępuje gielda_server.py)
    public/index.html      menu
    public/gielda-live.html   <- skopiuj z projektu, bez zmian
    public/zloto-pln.html     <- skopiuj z projektu, bez zmian

W repozytorium USUŃ stary katalog functions/ oraz plik _routes.json.

Build command: (puste)
Deploy command: npx wrangler deploy
Adres: https://gielda.<twoje-konto>.workers.dev

Test: /api/yahoo?url=https%3A%2F%2Fquery1.finance.yahoo.com%2Fv8%2Ffinance%2Fchart%2F%5EGSPC%3Frange%3D5d%26interval%3D1d
