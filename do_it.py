import subprocess
with open('do_it_out.txt', 'w') as f:
    try:
        res = subprocess.run(['c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION\\backend\\.venv\\Scripts\\python.exe', 'test_mysql.py'], capture_output=True, text=True, cwd='c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION')
        f.write("STDOUT:\n")
        f.write(res.stdout)
        f.write("\nSTDERR:\n")
        f.write(res.stderr)
    except Exception as e:
        f.write(str(e))
