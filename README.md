# Giełda na Cloudflare Pages

Struktura folderu (wrzuć do niego dwa pliki HTML):

    index.html            (gotowy – menu z linkami)
    gielda-live.html      <- skopiuj z projektu, bez zmian
    zloto-pln.html        <- skopiuj z projektu, bez zmian
    _routes.json          (Functions tylko dla /api/*)
    functions/api/yahoo.js (zastępuje gielda_server.py)

## Wdrożenie przez CLI (najprostsze, bez Git)
1. Załóż darmowe konto: https://dash.cloudflare.com
2. W folderze z plikami (wymagany Node.js):

       npx wrangler login
       npx wrangler pages deploy . --project-name gielda

3. Adres: https://gielda.pages.dev
   (Uwaga: przeciąganie folderu w panelu Cloudflare nie kompiluje katalogu
   functions/ – dlatego użyj wrangler albo GitHub.)

## Wdrożenie przez GitHub
Wrzuć folder do repozytorium, w Cloudflare: Pages -> Connect to Git,
Build command: (puste), Output directory: / .

## Test
Otwórz https://<projekt>.pages.dev/api/yahoo?url=https%3A%2F%2Fquery1.finance.yahoo.com%2Fv8%2Ffinance%2Fchart%2F%5EGSPC%3Frange%3D5d%26interval%3D1d
Powinien wrócić JSON. Strony w polu "Dane:" pokażą źródło "lokalny serwer"
(to ta sama ścieżka /api/yahoo – nazwa pochodzi z oryginalnego kodu).

## Limity (plan darmowy)
100 tys. wywołań Functions dziennie; hosting statyczny bez limitu.
Jedna otwarta karta = ok. 3 zapytania co 60 s; wyniki są cache'owane 30 s na brzegu.
