"""Roda testes/logica.html no Edge ou Chrome, sem janela, e mostra o resultado. Uso: python testes/rodar_logica.py [m02 m03 ...]"""
import html, pathlib, re, shutil, subprocess, sys, tempfile
sys.stdout.reconfigure(encoding='utf-8')
aqui = pathlib.Path(__file__).resolve().parent
nav = next((c for c in [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe', shutil.which('chromium'), shutil.which('google-chrome')] if c and pathlib.Path(c).exists()), None)
if not nav: sys.exit('Edge ou Chrome não encontrado.')
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    r = subprocess.run([nav, '--headless=new', '--disable-gpu', f'--user-data-dir={t}', '--virtual-time-budget=60000', '--dump-dom', (aqui / 'logica.html').as_uri() + ('?' + ','.join(sys.argv[1:]) if sys.argv[1:] else '')], capture_output=True, timeout=110)
m = re.search(r'<pre id="saida">(.*?)</pre>', r.stdout.decode('utf-8', 'replace'), re.S)
txt = html.unescape(m.group(1)) if m else f'Sem saída do navegador (código {r.returncode}).\n' + r.stderr.decode('utf-8', 'replace')[-1500:]
print(txt)
sys.exit(0 if 'RESULTADO: tudo passou' in txt else 1)
