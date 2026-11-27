FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html app.js sprint.js sprint-data.js pronunciation.js pronunciation-data.js notebook.js notebook-data.js practice-import.js practice-import-data.js listening-library.js us-voice.js styles.css sw.js manifest.webmanifest icon.svg /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/healthz || exit 1
