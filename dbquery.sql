-- Create Database
CREATE DATABASE mediconnect;
USE mediconnect;

-- 1️⃣ USER TABLE
CREATE TABLE user (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(100),
  phone VARCHAR(15),
  address TEXT
);

INSERT INTO user (name, email, password, phone, address) VALUES
('Hari Sundar', 'hari@gmail.com', 'hari123', '9876543210', 'Nagercoil, Tamil Nadu'),
('Divya Raj', 'divya@gmail.com', 'divya456', '9988776655', 'Madurai, Tamil Nadu');

-- 2️⃣ DOCTOR TABLE
CREATE TABLE doctor (
  doctor_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  specialization VARCHAR(100),
  email VARCHAR(100),
  phone VARCHAR(15)
);

INSERT INTO doctor (name, specialization, email, phone) VALUES
('Dr. Aravind', 'Cardiologist', 'aravind@hospital.com', '9123456780'),
('Dr. Priya', 'Dermatologist', 'priya@hospital.com', '9234567890');

-- 3️⃣ APPOINTMENT TABLE
CREATE TABLE appointment (
  appointment_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  doctor_id INT,
  appointment_date DATE,
  status VARCHAR(50),
  FOREIGN KEY (user_id) REFERENCES user(user_id),
  FOREIGN KEY (doctor_id) REFERENCES doctor(doctor_id)
);

INSERT INTO appointment (user_id, doctor_id, appointment_date, status) VALUES
(1, 1, '2025-10-14', 'Completed'),
(2, 2, '2025-10-15', 'Pending');

-- 4️⃣ PRESCRIPTION TABLE
CREATE TABLE prescription (
  prescription_id INT AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT,
  medicine_details TEXT,
  dosage_instructions TEXT,
  FOREIGN KEY (appointment_id) REFERENCES appointment(appointment_id)
);

INSERT INTO prescription (appointment_id, medicine_details, dosage_instructions) VALUES
(1, 'Paracetamol 500mg, Vitamin C 1000mg', 'Take after meal twice a day'),
(2, 'Cetirizine 10mg', 'Once daily before sleep');

-- 5️⃣ MEDICINE TABLE
CREATE TABLE medicine (
  medicine_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  description TEXT,
  price DECIMAL(10,2),
  offer_rate DECIMAL(5,2),
  public_rating DECIMAL(3,1),
  feedback TEXT
);

INSERT INTO medicine (name, description, price, offer_rate, public_rating, feedback) VALUES
('Paracetamol', 'Used to treat fever and mild pain', 45.00, 10.00, 4.5, 'Very effective and affordable'),
('Vitamin C', 'Boosts immunity and skin health', 120.00, 15.00, 4.7, 'Good supplement, works well');

-- 6️⃣ ORDERS TABLE
CREATE TABLE orders (
  order_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  medicine_id INT,
  quantity INT,
  total_amount DECIMAL(10,2),
  order_date DATE,
  FOREIGN KEY (user_id) REFERENCES user(user_id),
  FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id)
);

INSERT INTO orders (user_id, medicine_id, quantity, total_amount, order_date) VALUES
(1, 1, 2, 81.00, '2025-10-12'),
(2, 2, 1, 102.00, '2025-10-13');

-- 7️⃣ FEEDBACK TABLE
CREATE TABLE feedback (
  feedback_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  doctor_id INT,
  rating DECIMAL(3,1),
  comments TEXT,
  FOREIGN KEY (user_id) REFERENCES user(user_id),
  FOREIGN KEY (doctor_id) REFERENCES doctor(doctor_id)
);

INSERT INTO feedback (user_id, doctor_id, rating, comments) VALUES
(1, 1, 4.8, 'Doctor was friendly and gave clear advice'),
(2, 2, 4.5, 'Quick diagnosis and effective prescription');

