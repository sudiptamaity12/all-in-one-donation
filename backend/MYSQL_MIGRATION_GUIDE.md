# MySQL Migration Guide for Donation Platform

## 1. Prerequisites
- Install MySQL Server 8.x and MySQL Workbench.
- Create a database and user:

```sql
CREATE DATABASE donation_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'donation_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON donation_platform.* TO 'donation_user'@'localhost';
FLUSH PRIVILEGES;
```

## 2. Backend configuration
- Copy [backend/.env.example](backend/.env.example) to [backend/.env](backend/.env) and set values:

```env
DB_NAME=donation_platform
DB_USER=donation_user
DB_PASSWORD=strong_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

## 3. Install MySQL Python driver
```bash
cd backend
.venv\Scripts\python.exe -m pip install pymysql
```

## 4. Create and migrate schema
```bash
cd backend
.venv\Scripts\python.exe manage.py migrate
```

## 5. Import existing SQLite data
```bash
cd backend
.venv\Scripts\python.exe mysql_migration_helper.py
```

## 6. Verify the migration
```bash
cd backend
.venv\Scripts\python.exe manage.py check
.venv\Scripts\python.exe manage.py shell -c "from django.contrib.auth import get_user_model; print(get_user_model().objects.count())"
```

## 7. Run the backend
```bash
cd backend
.venv\Scripts\python.exe manage.py runserver
```

## Rollback
If the MySQL migration fails, keep the existing SQLite database intact and revert the settings to the previous SQLite configuration.
