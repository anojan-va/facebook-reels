# Finish a photoreal build reel: voice + soft ducked music + quiet ambience bed -> loudnorm -> mux.
# usage: python3 tools/build_finish.py projects/P "Title" [amb]   amb: wind | water | fire | none
import json, subprocess, sys, os
P, TITLE = sys.argv[1], sys.argv[2]; AMB = sys.argv[3] if len(sys.argv) > 3 else 'wind'
DUR = json.load(open(f'{P}/config.json'))['duration']
amb = {'wind': ('brown', 'lowpass=f=320,volume=0.07'), 'water': ('pink', 'highpass=f=500,lowpass=f=5000,volume=0.05'),
       'fire': ('brown', 'highpass=f=150,lowpass=f=1800,volume=0.05'), 'none': ('brown', 'volume=0')}[AMB]
flt = (f"[1:a]volume=0.15,afade=t=in:d=1.5,afade=t=out:st={DUR-2.5}:d=2.5[m];[2:a]{amb[1]},afade=t=in:d=1.5[w];"
       f"[m][0:a]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[md];"
       f"[0:a][md][w]amix=inputs=3:normalize=0,afade=t=out:st={DUR-0.6}:d=0.6,loudnorm=I=-15:TP=-1.5:LRA=9[out]")
a = f'{P}/build/final_audio.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/input/voiceover.wav', '-i', f'{P}/build/music.wav', '-f', 'lavfi', '-t', str(DUR), '-i', f'anoisesrc=color={amb[0]}:amplitude=0.6:seed=5',
                '-filter_complex', flt, '-map', '[out]', '-ar', '48000', '-ac', '2', a], check=True)
os.makedirs(f'{P}/out', exist_ok=True); out = f'{P}/out/{TITLE}.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/build/video_silent.mp4', '-i', a, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
print('FINAL', out)
