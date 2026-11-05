import os, time
st = os.stat('c:\\Users\\SUDIPTA\\OneDrive\\Desktop\\DONATION\\mysql-data\\ibdata1')
with open('ibdata1_stat.txt', 'w') as f:
    f.write(f"mtime: {time.ctime(st.st_mtime)}\n")
