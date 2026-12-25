import wave,math,array,json
with wave.open('Bloom.wav') as f:
 a=array.array('h',f.readframes(f.getnframes()))
# Two cascaded low passes and a high band, measured every 1/60 second.
lo=mid=0
energy=[]
for i in range(0,len(a)-1470,1470):
 l=h=0
 for j in range(i,i+1470,2):
  x=(a[j]+a[j+1])/65536
  lo+=.015*(x-lo);mid+=.28*(x-mid)
  l+=lo*lo;h+=(x-mid)**2
 energy.append((l**.5,h**.5))
out=[]
for v in zip(*energy):
 peak=sorted(v)[int(len(v)*.975)] or 1
 out.append([round(min(1,x/peak),3) for x in v])
open('bands.js','w').write('const bands='+json.dumps(out)+';')

