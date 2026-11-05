import os
import sqlite3
from pathlib import Path

import django


BASE_DIR = Path(__file__).resolve().parent
SQLITE_DB = BASE_DIR / 'db.sqlite3'


def export_sqlite_to_mysql():
    if not SQLITE_DB.exists():
        raise FileNotFoundError(f'SQLite database not found: {SQLITE_DB}')

    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core_project.settings')
    django.setup()

    from django.core.management import call_command
    from django.db import connection

    print('Creating MySQL schema...')
    call_command('migrate', verbosity=0, interactive=False)

    print('Loading data from SQLite into MySQL...')
    sqlite_conn = sqlite3.connect(SQLITE_DB)
    sqlite_cursor = sqlite_conn.cursor()
    sqlite_cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    tables = [row[0] for row in sqlite_cursor.fetchall()]

    with connection.cursor() as mysql_cursor:
        mysql_cursor.execute('SET FOREIGN_KEY_CHECKS = 0')

        for table in tables:
            if table in {'django_migrations'}:
                continue
            sqlite_cursor.execute(f'SELECT * FROM "{table}"')
            rows = sqlite_cursor.fetchall()
            if not rows:
                continue
            columns = [col[1] for col in sqlite_cursor.description]
            placeholders = ', '.join(['%s'] * len(columns))
            columns_sql = ', '.join([f'`{col}`' for col in columns])
            insert_sql = f'INSERT INTO `{table}` ({columns_sql}) VALUES ({placeholders})'
            for row in rows:
                mysql_cursor.execute(insert_sql, row)

        mysql_cursor.execute('SET FOREIGN_KEY_CHECKS = 1')

    sqlite_conn.close()
    print('SQLite data import completed.')


if __name__ == '__main__':
    export_sqlite_to_mysql()
