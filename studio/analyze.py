# usage: py analyze.py VIDEO OUTDIR
# Bikin bahan "baca" video buat Claude: transkrip.txt (Whisper) + frames.jpg (6 potongan gambar) + info.txt (durasi).
import sys, os, subprocess, json
vid, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid],
                           capture_output=True, text=True).stdout.strip() or 0)
open(os.path.join(out, 'info.txt'), 'w', encoding='utf-8').write(f'durasi: {dur:.2f} detik\n')
# 6 frame merata -> satu lembar
n = 6
fps = n / dur if dur > 0 else 1
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-vf', f'fps={fps:.5f},scale=270:-2,tile={n}x1', '-frames:v', '1',
                os.path.join(out, 'frames.jpg')])
# transkrip
try:
    from faster_whisper import WhisperModel
    import numpy as np
    pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                       capture_output=True).stdout, dtype=np.float32)
    m = WhisperModel(os.environ.get('WMODEL', 'small'), device='cpu', compute_type='int8')
    segs, info = m.transcribe(pcm, word_timestamps=False, beam_size=5)
    lines = [f'[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}' for s in segs]
    open(os.path.join(out, 'transkrip.txt'), 'w', encoding='utf-8').write(f'bahasa: {info.language}\n' + '\n'.join(lines) + '\n')
except Exception as e:
    open(os.path.join(out, 'transkrip.txt'), 'w', encoding='utf-8').write(f'(gagal transkrip: {e})\n')
print('ok')
