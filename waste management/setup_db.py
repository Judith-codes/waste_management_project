import mysql.connector
import os

try:
    conn = mysql.connector.connect(host='localhost', user='root', password='')
    cursor = conn.cursor()
    
    with open('schema.sql', 'r') as f:
        sql = f.read()
        
    for statement in sql.split(';'):
        if statement.strip():
            cursor.execute(statement)
            
    conn.commit()
    cursor.close()
    conn.close()
    print("Database setup successful.")
except Exception as e:
    print(f"Error setting up DB: {e}")
