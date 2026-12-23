# Finish the rainwater-harvesting reel: voice + soft ducked music + rain ambience that follows the weather -> loudnorm, mux.
import json, subprocess, sys
P = sys.argv[1] if len(sys.argv) > 1 else 'projects/rain-harvest'
LS = [l['start'] for l in json.load(open(f'{P}/timeline/lines.json'))]; DUR = json.load(open(f'{P}/config.json'))['duration']
L = lambda i: LS[i] if i < len(LS) else DUR
# rain level per narration line (0 dry .. 1 storm), matches the 3D weather
WET = {2: 0.7, 4: 0.6, 5: 0.6, 7: 0.35, 8: 0.6, 11: 1.0, 12: 0.6}
expr = '+'.join(f'{v}*between(t,{L(i)},{L(i+1)})' for i, v in WET.items())
flt = (f"[1:a]volume=0.15,afade=t=in:d=1.5,afade=t=out:st={DUR-2.5}:d=2.5[m];"
       f"[2:a]highpass=f=400,lowpass=f=7000,volume=0.22,volume='{expr}':eval=frame[r];"
       f"[3:a]lowpass=f=300,volume=0.05,volume='0.3+{expr}':eval=frame[w];"
       f"[m][0:a]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[md];"
       f"[0:a][md][r][w]amix=inputs=4:normalize=0,afade=t=out:st={DUR-0.6}:d=0.6,loudnorm=I=-15:TP=-1.5:LRA=9[out]")
a = f'{P}/build/final_audio.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/input/voiceover.wav', '-i', f'{P}/build/music.wav',
                '-f', 'lavfi', '-t', str(DUR), '-i', 'anoisesrc=color=pink:amplitude=0.5:seed=3', '-f', 'lavfi', '-t', str(DUR), '-i', 'anoisesrc=color=brown:amplitude=0.6:seed=5',
                '-filter_complex', flt, '-map', '[out]', '-ar', '48000', '-ac', '2', a], check=True)
out = f'{P}/out/How a Rainwater Harvesting System Works.mp4'
import os; os.makedirs(f'{P}/out', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/build/video_silent.mp4', '-i', a, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
print('FINAL', out)
