# Copia autocontenida de una página de dist/ para verla en el panel lateral (sin JS: el sitio funciona sin él)
import re, sys, base64, os
D='/home/user/site/dist'
def datauri(path):
    p=D+path if os.path.exists(D+path) else None
    if not p: return path
    ext=path.rsplit('.',1)[-1].lower()
    mt={'css':'text/css','woff2':'font/woff2','svg':'image/svg+xml','avif':'image/avif','webp':'image/webp','jpg':'image/jpeg','jpeg':'image/jpeg','png':'image/png'}[ext]
    return f'data:{mt};base64,'+base64.b64encode(open(p,'rb').read()).decode()
def snap(ruta, salida):
    h=open(D+ruta+'index.html',encoding='utf8').read()
    def css(m):
        c=open(D+m.group(1),encoding='utf8').read()
        c=re.sub(r'url\((["\']?)(/[^)"\']+)\1\)', lambda u: f'url({datauri(u.group(2))})', c)
        return f'<style>{c}</style>'
    h=re.sub(r'<link rel="stylesheet" href="(/_astro/[^"]+\.css)"[^>]*>', css, h)
    h=re.sub(r'<script\b[^>]*>.*?</script>', '', h, flags=re.S)
    h=re.sub(r'<link rel="preload"[^>]*>', '', h)
    h=re.sub(r'<source [^>]*>', '', h)
    def img(m):
        tag=m.group(0)
        ss=re.search(r'srcset="([^"]+)"', tag)
        src=re.search(r' src="([^"]+)"', tag).group(1)
        if ss:
            op=[x.strip().split(' ') for x in ss.group(1).split(',')]
            op=sorted([(int(w[:-1]),u) for u,w in op if w.endswith('w')])
            pick=[u for w,u in op if w>=700] or [op[-1][1]]
            src=pick[0]
        tag=re.sub(r' srcset="[^"]*"','',tag); tag=re.sub(r' sizes="[^"]*"','',tag)
        tag=re.sub(r' loading="lazy"','',tag)
        return re.sub(r' src="[^"]+"', f' src="{datauri(src)}"', tag)
    h=re.sub(r'<img\b[^>]*>', img, h)
    h=re.sub(r'href="(/favicon\.svg)"', lambda m: f'href="{datauri(m.group(1))}"', h)
    h=h.replace('<head>','<head><!-- Copia de vista previa sin JS: los enlaces no navegan -->',1)
    open(salida,'w',encoding='utf8').write(h)
    print(salida, round(os.path.getsize(salida)/1e6,1),'MB')
for r,s in [('/es/','inicio'),('/es/bodas/jose-y-caro/','historia-jose-y-caro'),('/es/bodas-por-la-iglesia/','bodas-por-la-iglesia'),('/es/escribeme/','escribeme')]:
    snap(r, f'/home/user/site/vista/{s}.html')
