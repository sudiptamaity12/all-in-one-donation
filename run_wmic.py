import subprocess
res = subprocess.run(['wmic', 'process', 'where', "name='mysqld.exe'", 'get', 'ExecutablePath'], capture_output=True, text=True)
with open('c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION\\wmic_out.txt', 'w') as f:
    f.write(res.stdout)
    f.write(res.stderr)
