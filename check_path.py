import subprocess
with open('path_check.txt', 'w') as f:
    try:
        res = subprocess.run(['where', 'mysql'], capture_output=True, text=True)
        f.write("mysql:\n")
        f.write(res.stdout)
    except: pass
    try:
        res = subprocess.run(['where', 'mysqld'], capture_output=True, text=True)
        f.write("\nmysqld:\n")
        f.write(res.stdout)
    except: pass
