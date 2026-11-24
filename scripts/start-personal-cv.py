#!/usr/bin/env python3
"""Deploy only this portfolio; preserve private settings and existing content."""
import json, os, pwd, re, socket, subprocess, sys, time
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
UNIT = 'personal-cv-tunnel.service'
ENV = ROOT / '.env.production'
def run(args, **kw):
    return subprocess.run(args, check=True, cwd=ROOT, **kw)
def output(args):
    return subprocess.check_output(args, cwd=ROOT, text=True).strip()
def tunnel_url():
    invocation=output(['systemctl','show',UNIT,'--property=InvocationID','--value'])
    if not re.fullmatch('[0-9a-f]{32}',invocation): return None
    logs=output(['journalctl','-b','--no-pager','-o','cat','_SYSTEMD_INVOCATION_ID='+invocation])
    urls=re.findall(r'https://[a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com\b',logs)
    return urls[-1] if urls else None
def main():
    action=sys.argv[1] if len(sys.argv)>1 else 'start'
    compose=['docker','compose','--env-file',str(ENV)]
    if action=='status':
        run(compose+['ps']); print(tunnel_url() or 'No public tunnel'); return
    if action=='logs': run(compose+['logs','--tail=100']); return
    if action=='stop':
        run(compose+['stop']); subprocess.run(['systemctl','stop',UNIT]); return
    if action not in ('start','restart'): raise RuntimeError('Use start, restart, status, logs, or stop')
    owner=pwd.getpwuid(ROOT.stat().st_uid).pw_name
    git=['runuser','-u',owner,'--','git','-C',str(ROOT)]
    if output(git+['status','--porcelain','--untracked-files=no']): raise RuntimeError('Commit tracked local changes before deploying')
    run(git+['pull','--ff-only'])
    if not ENV.exists(): raise RuntimeError('Create private .env.production first; see DEPLOYMENT.md')
    settings=dict(line.split('=',1) for line in ENV.read_text().splitlines() if '=' in line and not line.startswith('#'))
    port=int(settings.get('WEB_PORT','5008'))
    previous_port=port
    # Preserve our existing port, otherwise check sockets AND Docker reservations.
    existing=output(compose+['ps','-q','web'])
    if not existing:
        ids=output(['docker','ps','-q']).split()
        containers=json.loads(output(['docker','inspect',*ids])) if ids else []
        reserved={int(b['HostPort']) for c in containers for bindings in (c.get('NetworkSettings',{}).get('Ports') or {}).values() for b in (bindings or [])}
        while True:
            with socket.socket() as sock:
                try:
                    if port in reserved: raise OSError()
                    sock.bind(('127.0.0.1',port)); break
                except OSError: port+=1
    settings['WEB_PORT']=str(port)
    url=tunnel_url()
    active=subprocess.run(['systemctl','is-active','--quiet',UNIT]).returncode == 0
    if not url or not active or port != previous_port:
        subprocess.run(['systemctl','stop',UNIT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        run(['systemd-run','--unit='+UNIT,'--collect','--property=Restart=always','--property=RestartSec=5','/usr/local/bin/cloudflared','tunnel','--url','http://127.0.0.1:'+str(port),'--no-autoupdate'])
        for _ in range(120):
            time.sleep(1); url=tunnel_url()
            if url: break
        if not url: raise RuntimeError('Tunnel URL unavailable; inspect journalctl -u '+UNIT)
    settings['NEXT_PUBLIC_SITE_URL']=url
    settings['NEXTAUTH_URL']=url
    ENV.write_text(''.join(k+'='+v+'\n' for k,v in settings.items())); ENV.chmod(0o600)
    run(compose+['config','--quiet'])
    run(compose+['build'])
    run(compose+['run','--rm','--no-deps','web','node','node_modules/tsx/dist/cli.mjs','scripts/seed.ts'])
    run(compose+['up','-d','--force-recreate','web'])
    import urllib.request
    for _ in range(90):
        try:
            with urllib.request.urlopen('http://127.0.0.1:'+str(port)+'/en', timeout=5) as response:
                if response.status==200: print('Portfolio: '+url); return
        except Exception: time.sleep(2)
    raise RuntimeError('App health check failed; inspect launcher logs')
if __name__=='__main__':
    try: main()
    except Exception as error: print(str(error),file=sys.stderr); sys.exit(1)
