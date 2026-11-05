import subprocess
with open('docker_check.txt', 'w') as f:
    try:
        res = subprocess.run(['docker', 'ps'], capture_output=True, text=True)
        f.write("docker ps:\n")
        f.write(res.stdout)
        f.write(res.stderr)
    except Exception as e:
        f.write(f"Docker not found: {e}\n")
