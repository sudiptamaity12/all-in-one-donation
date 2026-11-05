import subprocess
try:
    res = subprocess.run(['c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION\\backend\\.venv\\Scripts\\python.exe', 'c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION\\setup_mysql.py'], capture_output=True, text=True, cwd='c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION')
    with open('c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION\\setup_log.txt', 'w') as f:
        f.write(res.stdout)
        f.write(res.stderr)
except Exception as e:
    with open('c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION\\setup_log.txt', 'w') as f:
        f.write(str(e))
