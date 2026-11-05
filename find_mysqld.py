import os
with open('find_mysqld.txt', 'w') as f:
    for root, dirs, files in os.walk('c:\\Users\\SUDIPTA\\OneDrive\\Desktop'):
        if 'mysqld.exe' in files:
            f.write(f"Found: {os.path.join(root, 'mysqld.exe')}\n")
