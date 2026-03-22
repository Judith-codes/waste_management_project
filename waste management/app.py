import os
from flask import Flask, render_template, request, jsonify
import mysql.connector
from datetime import datetime
from werkzeug.utils import secure_filename

app = Flask(__name__)

# Database configuration
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '', # Default localized XAMPP/WAMP password
    'database': 'waste_management'
}

UPLOAD_FOLDER = 'static/uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

def get_db_connection():
    return mysql.connector.connect(**db_config)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/admin')
def admin():
    return render_template('admin.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/api/complaints', methods=['GET'])
def get_complaints():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM complaints ORDER BY date DESC")
        complaints = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(complaints)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/complaints', methods=['POST'])
def create_complaint():
    try:
        description = request.form.get('description')
        location = request.form.get('location')
        latitude = request.form.get('latitude')
        longitude = request.form.get('longitude')
        
        if not all([description, location, latitude, longitude]):
            return jsonify({'error': 'Missing data'}), 400
            
        image_path = None
        if 'image' in request.files:
            file = request.files['image']
            if file.filename != '':
                filename = secure_filename(file.filename)
                fname, ext = os.path.splitext(filename)
                filename = f"{fname}_{int(datetime.now().timestamp())}{ext}"
                file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                file.save(file_path)
                image_path = f"/static/uploads/{filename}"
                
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO complaints (description, location, latitude, longitude, status, image_path) VALUES (%s, %s, %s, %s, 'Pending', %s)",
            (description, location, latitude, longitude, image_path)
        )
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Complaint created successfully'}), 201
    except Exception as e:
        import traceback
        return jsonify({'error': str(e), 'trace': traceback.format_exc()}), 500

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if username == 'admin' and password == 'admin123':
        return jsonify({'message': 'Login successful', 'token': 'fake-jwt-token'}), 200
    else:
        return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/admin/complaints/<int:id>/status', methods=['PUT'])
def update_status(id):
    try:
        data = request.json
        status = data.get('status')
        
        if status not in ['Pending', 'Resolved']:
            return jsonify({'error': 'Invalid status'}), 400
            
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE complaints SET status = %s WHERE id = %s", (status, id))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Status updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/complaints/<int:id>', methods=['DELETE'])
def delete_complaint(id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM complaints WHERE id = %s", (id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Complaint deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
