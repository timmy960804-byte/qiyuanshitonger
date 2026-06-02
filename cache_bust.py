import os, re
html_files = ['index.html', 'store.html', 'admin.html', 'login.html', 'profile.html']
version = '?v=20260602_6'

for f in html_files:
    if os.path.exists(f):
        content = open(f, 'r', encoding='utf-8').read()
        content = re.sub(r'(src|href)="([^"?]+)(?:\?v=[^"]+)?"', lambda m: f'{m.group(1)}="{m.group(2)}{version}"' if m.group(2).endswith(('.js', '.css')) else m.group(0), content)
        open(f, 'w', encoding='utf-8').write(content)
