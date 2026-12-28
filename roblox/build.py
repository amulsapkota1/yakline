"""Build a Studio XML place with the same Luau sources as the Rojo project."""
from xml.etree import ElementTree as ET
from itertools import count
from math import cos,sin
from pathlib import Path
import subprocess,sys
subprocess.run([sys.executable,'tests/run.py'],check=True)
root=ET.Element('roblox',version='4')
for s in ['null','nil']:ET.SubElement(root,'External').text=s
ids=count()
def prop(o,kind,name,value):
 e=ET.SubElement(o.find('Properties'),kind,name=name)
 if isinstance(value,dict):
  for k,v in value.items():ET.SubElement(e,k).text=str(v)
 else:e.text=str(value)
 return e
def item(parent,cls,name=None):
 o=ET.SubElement(parent,'Item',{'class':cls,'referent':'RBX%032X'%next(ids)})
 ET.SubElement(o,'Properties')
 prop(o,'string','Name',name or cls)
 return o
def script(parent,cls,name,file):
 o=item(parent,cls,name)
 prop(o,'ProtectedString','Source',Path('src/'+file+'.luau').read_text())
 return o
ws=item(root,'Workspace')
prop(ws,'bool','StreamingEnabled','false')
prop(item(root,'Players'),'bool','CharacterAutoLoads','false')
rs=item(root,'ReplicatedStorage')
item(rs,'RemoteEvent','Ride')
for name in ('Rules','Route'):script(rs,'ModuleScript',name,name)
script(item(root,'ServerScriptService'),'Script','Course','Course.server')
script(item(item(root,'StarterPlayer'),'StarterPlayerScripts'),'LocalScript','Yakline','Yakline.client')
preview=item(ws,'Folder','StudioPreview')
materials={'SmoothPlastic':272,'Wood':512,'Grass':1280,'Snow':1328,'Slate':800,'Neon':288}
for line in Path('preview.tsv').read_text().splitlines():
 data=line.split()
 x,y,z,a,w,h,d=map(float,data[:7])
 color,shape,mat=data[7:]
 o=item(preview,'Part','Trail')
 prop(o,'bool','Anchored','true')
 prop(o,'bool','CanCollide','false')
 prop(o,'token','shape',{'Block':1,'Ball':0,'Cylinder':2}[shape])
 prop(o,'token','Material',materials[mat])
 prop(o,'Color3uint8','Color3uint8',int('FF'+color,16))
 prop(o,'Vector3','size',dict(X=w,Y=h,Z=d))
 prop(o,'CoordinateFrame','CFrame',dict(X=x,Y=y,Z=z,R00=cos(a),R01=-sin(a),R02=0,R10=sin(a),R11=cos(a),R12=0,R20=0,R21=0,R22=1))
name='Yakline-Egg-Trail.rbxlx'
ET.ElementTree(root).write(name,encoding='utf-8',xml_declaration=True)
doc=ET.parse(name)
sources=[e.text for e in doc.iter('ProtectedString')]
assert sorted(sources)==sorted(p.read_text() for p in Path('src').glob('*.luau'))
assert len(doc.findall('.//Item[@class="Part"]'))>1000
print('PASS place XML, all four embedded scripts and edit preview')
