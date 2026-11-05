import subprocess
with open('winget_check.txt', 'w') as f:
    try:
        res = subprocess.run(['winget', '--version'], capture_output=True, text=True)
        f.write("winget:\n")
        f.write(res.stdout)
    except Exception as e:
        f.write(f"Winget not found: {e}\n")
