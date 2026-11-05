import pymysql
try:
    conn = pymysql.connect(host='127.0.0.1', user='root', password='')
    print("Success: MySQL is running and root has no password.")
    conn.close()
except Exception as e:
    print(f"Failed to connect: {e}")
