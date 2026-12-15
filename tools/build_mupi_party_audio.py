"""Generate both original MuPi Party loops. No samples or third-party music."""
import math, struct, wave
from pathlib import Path
DEST=Path(__file__).resolve().parents[1]/'examples/mupi-party/assets/audio'
SONGS={'bounce':(112,[60,64,67,72,67,64,62,67,65,69,72,76,72,69,67,62]),'march':(124,[60,60,67,67,69,69,67,64,65,65,64,64,62,62,60,67])}
def main():
    DEST.mkdir(parents=True,exist_ok=True)
    for name,(bpm,notes) in SONGS.items():
        rate=24000;beat=60/bpm;duration=beat*len(notes)*2;frames=bytearray()
        for i in range(round(duration*rate)):
            t=i/rate;local=t%beat;note=notes[int(t/beat)%len(notes)];f=440*2**((note-69)/12)
            env=min(1,local/.01)*math.exp(-local*5)
            tone=(math.sin(2*math.pi*f*t)+.18*math.sin(4*math.pi*f*t))*.16*env
            bass=.10*math.sin(2*math.pi*70*local)*math.exp(-local*25)
            fade=min(1,t/.01,(duration-t)/.01)
            frames+=struct.pack('<h',round(max(-.7,min(.7,tone+bass))*fade*32767))
        with wave.open(str(DEST/(name+'.wav')),'wb') as out:
            out.setparams((1,2,rate,0,'NONE','not compressed'));out.writeframes(frames)
        print(name,len(frames),'bytes')
if __name__=='__main__':main()
