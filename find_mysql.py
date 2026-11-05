import os
import glob
with open('mysql_paths.txt', 'w') as f:
    for base in ['C:\\Program Files\\MySQL', 'C:\\Program Files (x86)\\MySQL']:
        if os.path.exists(base):
            for d in os.listdir(base):
                f.write(f"Found: {os.path.join(base, d)}\n")
                if os.path.exists(os.path.join(base, d, 'bin', 'mysql.exe')):
                    f.write(f"  -> contains mysql.exe\n")
