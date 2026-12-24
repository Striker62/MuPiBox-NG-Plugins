"""Draw original arithmetic prototype cover and icon; requires Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1]

def build():
    out=ROOT/'examples/mupi-rechenspass/assets';out.mkdir(parents=True,exist_ok=True)
    im=Image.new('RGB',(512,512),'#f8f2e7');d=ImageDraw.Draw(im)
    fonts=['C:/Windows/Fonts/segoeuib.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
    def font(n):
        return next((ImageFont.truetype(p,n) for p in fonts if Path(p).exists()),ImageFont.load_default())
    d.rounded_rectangle((14,14,498,498),radius=64,fill='#327f79')
    d.text((256,48),'MuPi',font=font(54),anchor='mt',fill='white')
    d.text((256,112),'Rechenspaß',font=font(48),anchor='mt',fill='white')
    for box in [(38,200,242,390),(270,200,474,390)]:d.rounded_rectangle(box,radius=30,fill='#fffdf8')
    for x in [95,174]:
        d.ellipse((x-29,258,x+29,326),fill='#ed6656');d.line((x,261,x+5,245),fill='#70442e',width=7)
        d.ellipse((x+1,242,x+23,253),fill='#57a95d');d.arc((x-20,266,x-4,293),90,230,fill='#ffb49a',width=4)
    for x,y in [(309,275),(377,275),(343,331)]:
        d.rounded_rectangle((x,y,x+55,y+25),radius=6,fill='#55a8ce');d.polygon([(x+7,y),(x+18,y-15),(x+40,y-15),(x+49,y)],fill='#55a8ce')
        for dx in [12,43]:d.ellipse((x+dx-6,y+16,x+dx+6,y+28),fill='#344559')
    d.text((256,406),'+  -  x  :',font=font(52),anchor='mt',fill='white')
    im.save(out/'cover.png');im.resize((128,128),Image.Resampling.LANCZOS).save(out/'icon.png')
if __name__=='__main__':build()
