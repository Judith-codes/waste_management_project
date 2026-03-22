CREATE DATABASE IF NOT EXISTS waste_management;
USE waste_management;

CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    date DATETIME DEFAULT CURRENT_TIMESTAMP
);
