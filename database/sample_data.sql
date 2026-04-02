-- Sample data for RapidRx database
-- Run this after schema.sql to populate the database with test data

-- Insert sample users (password is 'password123' hashed with bcrypt)
INSERT INTO users (email, username, hashed_password, full_name, phone, preferred_language, role, address, latitude, longitude) VALUES
('admin@rapidrx.com', 'admin', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lW1QvPm7cu2C', 'Admin User', '+919876543210', 'english', 'admin', 'Admin Office, Mumbai', 19.0760, 72.8777),
('pharmacy1@example.com', 'pharmacy1', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lW1QvPm7cu2C', 'City Pharmacy', '+919876543211', 'english', 'pharmacy', 'Shop 1, Main Street, Mumbai', 19.0825, 72.8827),
('pharmacy2@example.com', 'pharmacy2', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lW1QvPm7cu2C', 'MedPlus Pharmacy', '+919876543212', 'english', 'pharmacy', 'Shop 5, Market Road, Mumbai', 19.0700, 72.8700),
('user1@example.com', 'user1', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lW1QvPm7cu2C', 'John Doe', '+919876543213', 'hindi', 'user', 'Apartment 101, Mumbai', 19.0760, 72.8777),
('user2@example.com', 'user2', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lW1QvPm7cu2C', 'Jane Smith', '+919876543214', 'marathi', 'user', 'House 202, Mumbai', 19.0850, 72.8900);

-- Insert sample pharmacies
INSERT INTO pharmacies (owner_id, name, license_number, address, latitude, longitude, phone, is_verified, is_open) VALUES
(2, 'City Pharmacy', 'PH-MUM-001', 'Shop 1, Main Street, Andheri, Mumbai - 400058', 19.0825, 72.8827, '+919876543211', TRUE, TRUE),
(3, 'MedPlus Pharmacy', 'PH-MUM-002', 'Shop 5, Market Road, Bandra, Mumbai - 400050', 19.0700, 72.8700, '+919876543212', TRUE, TRUE);

-- Insert sample medicines
INSERT INTO medicines (name, generic_name, manufacturer, description, dosage_form, strength, requires_prescription) VALUES
('Paracetamol 500mg', 'Paracetamol', 'Cipla Ltd', 'Pain reliever and fever reducer', 'Tablet', '500mg', FALSE),
('Dolo 650', 'Paracetamol', 'Micro Labs', 'Pain reliever and fever reducer', 'Tablet', '650mg', FALSE),
('Aspirin', 'Acetylsalicylic Acid', 'Bayer', 'Pain reliever, anti-inflammatory', 'Tablet', '75mg', FALSE),
('Azithromycin', 'Azithromycin', 'Sun Pharma', 'Antibiotic', 'Tablet', '500mg', TRUE),
('Amoxicillin', 'Amoxicillin', 'Cipla Ltd', 'Antibiotic', 'Capsule', '250mg', TRUE),
('Cetirizine', 'Cetirizine', 'Dr. Reddy\'s', 'Antihistamine for allergies', 'Tablet', '10mg', FALSE),
('Omeprazole', 'Omeprazole', 'Lupin', 'Proton pump inhibitor for acid reflux', 'Capsule', '20mg', FALSE),
('Metformin', 'Metformin', 'USV Ltd', 'Diabetes medication', 'Tablet', '500mg', TRUE),
('Crocin Advance', 'Paracetamol', 'GSK', 'Fast acting pain relief', 'Tablet', '500mg', FALSE),
('Combiflam', 'Ibuprofen + Paracetamol', 'Sanofi', 'Pain and fever relief', 'Tablet', '400mg+325mg', FALSE),
('Ibuprofen', 'Ibuprofen', 'Abbott', 'Pain relief and anti-inflammatory medicine', 'Tablet', '400mg', FALSE),
('Pantoprazole', 'Pantoprazole', 'Sun Pharma', 'Acidity and GERD management', 'Tablet', '40mg', FALSE),
('Vitamin C', 'Ascorbic Acid', 'Himalaya', 'Immunity support supplement', 'Tablet', '500mg', FALSE),
('ORS Sachet', 'Oral Rehydration Salts', 'Electral', 'Rehydration salts for dehydration', 'Powder', '21.8g', FALSE),
('Cough Syrup DX', 'Dextromethorphan', 'Benadryl', 'Dry cough relief syrup', 'Syrup', '100ml', FALSE),
('Zincovit', 'Multivitamin + Zinc', 'Apex', 'Daily multivitamin support', 'Tablet', '1 tablet', FALSE),
('Montelukast + Levocetirizine', 'Montelukast + Levocetirizine', 'Cipla Ltd', 'Allergy and wheezing control', 'Tablet', '10mg+5mg', TRUE),
('Telmisartan', 'Telmisartan', 'Glenmark', 'Hypertension management', 'Tablet', '40mg', TRUE),
('Amlodipine', 'Amlodipine', 'Pfizer', 'Blood pressure control', 'Tablet', '5mg', TRUE),
('Atorvastatin', 'Atorvastatin', 'Ranbaxy', 'Cholesterol reduction medicine', 'Tablet', '10mg', TRUE);

-- Insert sample inventory for City Pharmacy
INSERT INTO inventory (pharmacy_id, medicine_id, quantity, price, expiry_date) VALUES
(1, 1, 100, 5.00, '2026-12-31 23:59:59'),
(1, 2, 80, 15.00, '2026-11-30 23:59:59'),
(1, 3, 50, 8.00, '2026-10-31 23:59:59'),
(1, 4, 30, 120.00, '2026-09-30 23:59:59'),
(1, 6, 60, 12.00, '2026-12-31 23:59:59'),
(1, 7, 45, 18.00, '2026-08-31 23:59:59'),
(1, 9, 90, 6.00, '2026-12-31 23:59:59'),
(1, 10, 70, 22.00, '2026-11-30 23:59:59');

-- Insert sample inventory for MedPlus Pharmacy
INSERT INTO inventory (pharmacy_id, medicine_id, quantity, price, expiry_date) VALUES
(2, 1, 120, 4.50, '2027-01-31 23:59:59'),
(2, 2, 100, 14.00, '2026-12-31 23:59:59'),
(2, 4, 25, 125.00, '2026-10-31 23:59:59'),
(2, 5, 40, 95.00, '2026-11-30 23:59:59'),
(2, 6, 80, 11.00, '2027-01-31 23:59:59'),
(2, 8, 35, 85.00, '2026-09-30 23:59:59'),
(2, 9, 110, 5.50, '2027-02-28 23:59:59'),
(2, 10, 65, 20.00, '2026-12-31 23:59:59');

-- Insert additional inventory for newly added general medicines
INSERT INTO inventory (pharmacy_id, medicine_id, quantity, price, expiry_date) VALUES
(1, 11, 120, 18.00, '2027-05-31 23:59:59'),
(1, 12, 95, 24.00, '2027-04-30 23:59:59'),
(1, 13, 150, 10.00, '2027-06-30 23:59:59'),
(1, 14, 85, 22.00, '2027-03-31 23:59:59'),
(1, 15, 70, 95.00, '2027-02-28 23:59:59'),
(1, 16, 105, 16.00, '2027-07-31 23:59:59'),
(1, 17, 80, 55.00, '2027-01-31 23:59:59'),
(1, 18, 78, 30.00, '2027-08-31 23:59:59'),
(1, 19, 110, 7.00, '2027-09-30 23:59:59'),
(1, 20, 90, 12.00, '2027-10-31 23:59:59'),
(2, 11, 130, 17.50, '2027-06-30 23:59:59'),
(2, 12, 100, 23.00, '2027-05-31 23:59:59'),
(2, 13, 160, 9.50, '2027-07-31 23:59:59'),
(2, 14, 95, 21.50, '2027-04-30 23:59:59'),
(2, 15, 75, 92.00, '2027-03-31 23:59:59'),
(2, 16, 115, 15.50, '2027-08-31 23:59:59'),
(2, 17, 88, 54.00, '2027-02-28 23:59:59'),
(2, 18, 82, 29.00, '2027-09-30 23:59:59'),
(2, 19, 120, 6.50, '2027-10-31 23:59:59'),
(2, 20, 95, 11.50, '2027-11-30 23:59:59');

-- Insert sample orders
INSERT INTO orders (user_id, pharmacy_id, status, total_amount, delivery_address, delivery_latitude, delivery_longitude, distance_km, is_emergency, notes) VALUES
(4, 1, 'delivered', 40.00, 'Apartment 101, Andheri West, Mumbai - 400058', 19.0760, 72.8777, 0.85, FALSE, 'Please call before delivery'),
(4, 2, 'out_for_delivery', 28.50, 'Apartment 101, Andheri West, Mumbai - 400058', 19.0760, 72.8777, 2.30, TRUE, 'Emergency delivery needed'),
(5, 1, 'pending', 52.00, 'House 202, Bandra East, Mumbai - 400051', 19.0850, 72.8900, 1.20, FALSE, NULL);

-- Insert sample order items
INSERT INTO order_items (order_id, medicine_id, quantity, price) VALUES
-- Order 1 items
(1, 2, 2, 15.00),
(1, 6, 1, 12.00),
-- Order 2 items
(2, 1, 3, 4.50),
(2, 9, 2, 5.50),
-- Order 3 items
(3, 10, 2, 22.00),
(3, 3, 1, 8.00);

-- Verify data insertion
SELECT CONCAT('Users count: ', COUNT(*)) AS result FROM users;
SELECT CONCAT('Pharmacies count: ', COUNT(*)) AS result FROM pharmacies;
SELECT CONCAT('Medicines count: ', COUNT(*)) AS result FROM medicines;
SELECT CONCAT('Inventory items count: ', COUNT(*)) AS result FROM inventory;
SELECT CONCAT('Orders count: ', COUNT(*)) AS result FROM orders;
SELECT CONCAT('Order items count: ', COUNT(*)) AS result FROM order_items;
