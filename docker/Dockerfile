# DarDerDor Studio (dulu LEBIHFIT Studio) buat Synology Container Manager
# Isi: Node 20 (web + render), Python (yt-dlp, faster-whisper), ffmpeg, Chromium (render frame)
FROM node:20-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive TZ=Asia/Jakarta \
    PIP_BREAK_SYSTEM_PACKAGES=1 PIP_NO_CACHE_DIR=1
RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 python3-pip ffmpeg chromium fonts-dejavu-core ca-certificates tzdata \
    && rm -rf /var/lib/apt/lists/*
RUN pip3 install faster-whisper "yt-dlp[default,curl-cffi]" gallery-dl numpy pillow \
    && npm install -g playwright-core@1.65.1

# Folder 00_LEBIHFIT di-mount ke /data (lihat compose.yaml)
ENV HOST=0.0.0.0 PORT=4321 PY=python3 \
    CHROME=/usr/bin/chromium RW=2 \
    NODE_PATH=/usr/local/lib/node_modules PW=/usr/local/lib/node_modules/playwright-core \
    HF_HOME=/data/_kit/.cache/hf WMODEL=small
WORKDIR /data/_kit/studio
EXPOSE 4321
# update yt-dlp tiap container start (situs sering ganti format), lalu jalankan web
CMD ["sh", "-c", "pip3 install -q -U 'yt-dlp[default,curl-cffi]' gallery-dl || true; exec node server.js"]
