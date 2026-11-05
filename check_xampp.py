import os
with open('xampp_check.txt', 'w') as f:
    f.write(str(os.path.exists('C:\\xampp\\mysql\\bin\\mysqld.exe')))
