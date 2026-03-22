import mysql.connector
import random

seed_data = [
    ("Overflowing bins near the bus stand", "Kanjirappally Bus Stand", 9.5550, 76.7850),
    ("Plastic waste dumped on the roadside", "Pettah Kavala, Kanjirappally", 9.5510, 76.7890),
    ("Garbage piling up near market entrance", "Kanjirappally Market", 9.5535, 76.7885),
    ("Hospital waste found near stream", "Near General Hospital", 9.5565, 76.7860),
    ("Uncollected trash for a week", "AKJM School Road", 9.5580, 76.7845)
]

try:
    conn = mysql.connector.connect(host='localhost', user='root', password='', database='waste_management')
    cursor = conn.cursor()
    
    for desc, loc, lat, lng in seed_data:
        # random jitter
        jitter_lat = lat + random.uniform(-0.002, 0.002)
        jitter_lng = lng + random.uniform(-0.002, 0.002)
        cursor.execute(
            "INSERT INTO complaints (description, location, latitude, longitude, status) VALUES (%s, %s, %s, %s, 'Pending')",
            (desc, loc, jitter_lat, jitter_lng)
        )
    conn.commit()
    print("Seed data inserted successfully.")
except Exception as e:
    print(e)
finally:
    if 'cursor' in locals(): cursor.close()
    if 'conn' in locals(): conn.close()
