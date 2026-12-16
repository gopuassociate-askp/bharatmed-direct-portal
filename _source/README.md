# Source code of the Indian side (/india)

`/india` on the website is the built output of `swasthya-map/frontend` in this folder. This folder is not deployed (see `.vercelignore`).

To change the Indian side:

```
cd _source/swasthya-map/frontend
mkdir -p public && cp -a ../../../india/hdata public/   # hospital data, if not already there
npm ci
npx tsc
npx vite build --mode pages --base=/india/ --outDir ../../../india --emptyOutDir
```
