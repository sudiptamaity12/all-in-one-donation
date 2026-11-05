import urllib.request
import zipfile
import os
import subprocess
import threading
import time

url = "https://archive.mariadb.org/mariadb-10.11.6/winx64-packages/mariadb-10.11.6-winx64.zip"
zip_path = "mariadb.zip"
extract_path = "mariadb"

if not os.path.exists(extract_path):
    print("Downloading MariaDB...")
    urllib.request.urlretrieve(url, zip_path)
    print("Extracting MariaDB...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_path)
    print("Extracted!")

bin_dir = os.path.join(extract_path, "mariadb-10.11.6-winx64", "bin")
data_dir = os.path.join(extract_path, "mariadb-10.11.6-winx64", "data")

if not os.path.exists(data_dir):
    print("Initializing Database...")
    subprocess.run([os.path.join(bin_dir, "mysql_install_db.exe"), f"--datadir={data_dir}"])

print("Starting MariaDB...")
def start_mysql():
    subprocess.run([os.path.join(bin_dir, "mysqld.exe"), f"--datadir={data_dir}", "--console"])

t = threading.Thread(target=start_mysql, daemon=True)
t.start()

time.sleep(5)
print("MySQL should be running now.")
