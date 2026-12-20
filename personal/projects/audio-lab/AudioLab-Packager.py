#!/usr/bin/env python3
"""Build a private Audio Lab v1 JSON pack from source-identical PCM WAV excerpts.
Usage: python3 AudioLab-Packager.py manifest.json result.json
Requires numpy. Manifest: keys id,title,subtitle,labels,clips[{label,timestamp,files:[paths],start:seconds}],tests[{title,focus,prompt,pair:[indices],meaning}],duration (seconds, default 12). Files must have matching 16/24-bit stereo PCM sample rates. Matching gain is applied after native processing. Original WAVs are unchanged.
"""
import sys,json,wave,math,base64
from pathlib import Path
import numpy as np

def read(p):
    with wave.open(str(p),'rb') as w:
        ch,width,rate,n=w.getparams()[:4]; b=w.readframes(n)
    if ch!=2 or width not in (2,3): raise ValueError(f'{p}: requires stereo PCM 16/24-bit WAV')
    if width==2: x=np.frombuffer(b,'<i2').astype(np.float32)/32768
    else:
        a=np.frombuffer(b,np.uint8).reshape(-1,3).astype(np.int32); a=a[:,0]+(a[:,1]<<8)+(a[:,2]<<16)
        x=((a^8388608)-8388608).astype(np.float32)/8388608
    return x.reshape(-1,2),rate

def db(v):return float(10*np.log10(max(v,1e-30)))
def metric(x,rate):
    N=rate//10; f=np.fft.rfftfreq(N,1/rate); w=np.hanning(N)
    z=x[:len(x)//N*N].reshape(-1,N,2)*w[None,:,None]
    s=(abs(np.fft.rfft(z,axis=1))**2).sum((0,2));s[1:-1]*=2;s/=len(z)*N*N*2*(w*w).mean()
    t=1j*np.tan(np.pi*f/rate)
    def filt(fc,Q,V=1):
        u=t/np.tan(np.pi*fc/rate)
        return (V*u*u+V**.49966*u/Q+(1 if V!=1 else 0))/(u*u+u/Q+1)
    K=abs(filt(38.135,.50033)*filt(1681.97,.70718,10**(3.99984/20)))**2
    kw=float(s@K); peak=float(abs(x).max());rms=float(np.sqrt((x*x).mean()))
    if kw<1e-12:raise ValueError('Silent example; cannot level match')
    return dict(level=db(kw),peak=20*math.log10(peak),crest=20*math.log10(peak/rms),corr=float(np.corrcoef(x.T)[0,1]))

def build(manifest):
    dur=float(manifest.get('duration',12)); result={k:manifest[k] for k in ('id','title','subtitle','labels','tests')};result.update(schema='audio-lab/v1',channels=2,duration=dur,clips=[],variants=[],metrics=[])
    actual_rate=None
    for clip in manifest['clips']:
        xs=[]; ms=[]
        for path in clip['files']:
            x,rate=read(path)
            if actual_rate is None:actual_rate=rate
            if rate!=actual_rate:raise ValueError('Sample rates differ')
            a=round(clip.get('start',0)*rate);n=round(dur*rate);x=x[a:a+n].copy()
            if len(x)!=n:raise ValueError(f'{path}: excerpt too short')
            xs.append(x);ms.append(metric(x,rate))
        if len(xs)!=len(manifest['labels']):raise ValueError('Variant count mismatch')
        target=min([-20]+[m['level']-m['peak']-1.2 for m in ms]); encoded=[]
        for x,m in zip(xs,ms):
            g=10**((target-m['level'])/20);x*=g;L=round(.01*rate);x[:L]*=np.linspace(0,1,L)[:,None];x[-L:]*=np.linspace(1,0,L)[:,None]
            pcm=np.rint(np.clip(x,-.99999,.99999)*32767).astype('<i2');y=pcm.astype(np.float32)/32767
            m['matched_level']=metric(y,rate)['level'];m['comparison_gain_db']=20*math.log10(g);m['sample_peak_matched']=20*math.log10(float(abs(y).max()))
            encoded.append(base64.b64encode(pcm.tobytes()).decode())
        result['clips'].append({k:clip[k] for k in ('label','timestamp')});result['variants'].append(encoded);result['metrics'].append(ms)
        span=max(m['matched_level'] for m in ms)-min(m['matched_level'] for m in ms)
        if span>.3:raise ValueError('Loudness match failed')
    result['sampleRate']=actual_rate
    return result
if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('Usage: AudioLab-Packager.py manifest.json pack.json')
    Path(sys.argv[2]).write_text(json.dumps(build(json.loads(Path(sys.argv[1]).read_text())),separators=(',',':')))
