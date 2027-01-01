import json, urllib.request, uuid
env = dict(l.split('=',1) for l in open('.env') if '=' in l)
env = {k.strip(): v.strip().strip('"\'') for k,v in env.items()}
base = f"https://api.cloudflare.com/client/v4/accounts/{env['CF_ACCOUNT_ID']}/workers/scripts/afri-core-api"
H = {'Authorization': 'Bearer ' + env['CF_API_TOKEN']}
old = urllib.request.urlopen(urllib.request.Request(base, headers=H)).read()
open('worker_backup_live.js','wb').write(old)
print('backup bytes', len(old))
r = json.load(urllib.request.urlopen(urllib.request.Request(base+'/settings', headers=H)))['result']
bindings = r.get('bindings', [])
for b in bindings:
    if b.get('name') == 'GROQ_API_KEY' and b.get('type') == 'plain_text':
        assert b.get('text'), 'GROQ value missing, abort'
        b['type'] = 'secret_text'
meta = {'main_module':'worker.js','compatibility_date':r.get('compatibility_date'),'bindings':[b for b in bindings if b.get('type')!='secret_text'],'keep_bindings':['secret_text']}
code = open('worker_live.js','rb').read()
bd = uuid.uuid4().hex
body = b''
for name, fn, ct, data in [('metadata',None,'application/json',json.dumps(meta).encode()),('worker.js','worker.js','application/javascript+module',code)]:
    body += f'--{bd}\r\nContent-Disposition: form-data; name="{name}"'.encode()
    if fn: body += f'; filename="{fn}"'.encode()
    body += f'\r\nContent-Type: {ct}\r\n\r\n'.encode() + data + b'\r\n'
body += f'--{bd}--\r\n'.encode()
req = urllib.request.Request(base, data=body, method='PUT', headers={**H,'Content-Type':f'multipart/form-data; boundary={bd}'})
d = json.load(urllib.request.urlopen(req))
print('deploy success', d.get('success'), d.get('errors'))
