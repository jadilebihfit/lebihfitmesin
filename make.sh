#!/bin/bash
# usage: ./make.sh PAGE.html SOURCE_AUDIO_OR_VIDEO OUTPUT.mp4
set -e; cd "$(dirname "$0")"; dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$2")
fr=/tmp/frames_$(basename "$1" .html); mkdir -p $fr
PAGE="$1" DUR=$dur OUT=$fr node render.js
ffmpeg -v error -y -framerate 60 -i $fr/%05d.jpg -i "$2" -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$3"
python3 jump.py $fr; rm -rf $fr
