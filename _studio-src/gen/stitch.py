import sys
from PIL import Image
# usage: stitch.py out W H  tile:x:y ...
out,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
c=Image.new('RGB',(W,H))
for t in sys.argv[4:]:
  f,x,y=t.rsplit(':',2); im=Image.open(f).convert('RGB'); c.paste(im,(int(x),int(y)))
c.save(out,quality=92)
print(c.size)
