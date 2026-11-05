import subprocess
with open('services.txt', 'w') as f:
    res = subprocess.run(['sc', 'query'], capture_output=True, text=True)
    f.write(res.stdout)
    f.write(res.stderr)
