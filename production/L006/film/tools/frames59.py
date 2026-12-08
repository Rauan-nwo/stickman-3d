import sys,re,subprocess
T0=394.9
src=open('production/L006/animatic/shotlist.md',encoding='utf-8').read()
rows=re.findall(r'^\| (\d+) \| (\d+):([\d.]+)–(\d+):([\d.]+) \|',src,re.M)
lo,hi=int(sys.argv[1]),int(sys.argv[2])
fr=[]
for n,m1,s1,m2,s2 in rows:
  n=int(n)
  if lo<=n<=hi:
    a=int(m1)*60+float(s1)-T0;b=int(m2)*60+float(s2)-T0
    fr+= [int((a+.15)*30),int((a+b)/2*30),int((b-.1)*30)]
print(','.join(map(str,fr)))
