import mysql.connector

try:
    conn = mysql.connector.connect(host='localhost', user='root', password='', database='waste_management')
    cursor = conn.cursor()
    
    # Check if column exists
    cursor.execute("SHOW COLUMNS FROM complaints LIKE 'image_path'")
    result = cursor.fetchone()
    
    if not result:
        cursor.execute("ALTER TABLE complaints ADD COLUMN image_path VARCHAR(255) DEFAULT NULL")
        conn.commit()
        print("Column image_path added successfully.")
    else:
        print("Column image_path already exists.")
except Exception as e:
    print(e)
finally:
    if 'cursor' in locals(): cursor.close()
    if 'conn' in locals(): conn.close()
