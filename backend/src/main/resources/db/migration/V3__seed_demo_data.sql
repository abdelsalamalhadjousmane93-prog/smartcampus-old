-- Demo data (development and demonstration only: remove or disable for a real deployment).
-- All demo accounts use the password: SmartCampus2026

INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES
    ('Admin',   'SmartCampus', 'admin@usms.ac.ma',   '$2a$10$hs2MkEsyVMa2EaQsS/41VuedOmoIAqLJgtSQhYO1u5sIoPmCTpuEq', 'ADMIN'),
    ('Staff',   'Demo',        'staff@usms.ac.ma',   '$2a$10$hs2MkEsyVMa2EaQsS/41VuedOmoIAqLJgtSQhYO1u5sIoPmCTpuEq', 'STAFF'),
    ('Student', 'Demo',        'student@usms.ac.ma', '$2a$10$hs2MkEsyVMa2EaQsS/41VuedOmoIAqLJgtSQhYO1u5sIoPmCTpuEq', 'STUDENT');

INSERT INTO equipment (name) VALUES
    ('Projector'),
    ('Whiteboard'),
    ('Video conferencing'),
    ('Computers'),
    ('Air conditioning'),
    ('Power outlets'),
    ('Microphone'),
    ('Wi-Fi');

INSERT INTO rooms (name, building, floor_number, capacity, room_type, description) VALUES
    ('Study Room 1',   'Library',     0,   6, 'STUDY_ROOM',   'Quiet group study room'),
    ('Study Room 2',   'Library',     0,   8, 'STUDY_ROOM',   'Group study room with a screen'),
    ('Study Room 3',   'Library',     1,  10, 'STUDY_ROOM',   'Large study room on the first floor'),
    ('Lab Info 1',     'Building A',  1,  30, 'LAB',          'Computer lab with 30 workstations'),
    ('Lab Info 2',     'Building A',  1,  24, 'LAB',          'Computer lab for practical sessions'),
    ('Lab Network',    'Building B',  0,  20, 'LAB',          'Networking and systems lab'),
    ('Classroom A101', 'Building A',  1,  40, 'CLASSROOM',    'Standard classroom'),
    ('Classroom A102', 'Building A',  1,  40, 'CLASSROOM',    'Standard classroom'),
    ('Classroom B201', 'Building B',  2,  50, 'CLASSROOM',    'Large classroom'),
    ('Amphitheater 1', 'Main Hall',   0, 200, 'AMPHITHEATER', 'Main amphitheater'),
    ('Amphitheater 2', 'Main Hall',   0, 120, 'AMPHITHEATER', 'Secondary amphitheater'),
    ('Meeting Room',   'Admin Block', 1,  12, 'CLASSROOM',    'Meeting and seminar room');

INSERT INTO room_equipment (room_id, equipment_id)
SELECT r.id, e.id
FROM (VALUES
    ('Study Room 1', 'Power outlets'), ('Study Room 1', 'Wi-Fi'), ('Study Room 1', 'Whiteboard'),
    ('Study Room 2', 'Power outlets'), ('Study Room 2', 'Wi-Fi'), ('Study Room 2', 'Projector'),
    ('Study Room 3', 'Power outlets'), ('Study Room 3', 'Wi-Fi'), ('Study Room 3', 'Whiteboard'),
    ('Lab Info 1', 'Computers'), ('Lab Info 1', 'Projector'), ('Lab Info 1', 'Air conditioning'), ('Lab Info 1', 'Wi-Fi'),
    ('Lab Info 2', 'Computers'), ('Lab Info 2', 'Projector'), ('Lab Info 2', 'Wi-Fi'),
    ('Lab Network', 'Computers'), ('Lab Network', 'Whiteboard'), ('Lab Network', 'Wi-Fi'),
    ('Classroom A101', 'Projector'), ('Classroom A101', 'Whiteboard'),
    ('Classroom A102', 'Projector'), ('Classroom A102', 'Whiteboard'),
    ('Classroom B201', 'Projector'), ('Classroom B201', 'Whiteboard'), ('Classroom B201', 'Air conditioning'),
    ('Amphitheater 1', 'Projector'), ('Amphitheater 1', 'Microphone'), ('Amphitheater 1', 'Video conferencing'), ('Amphitheater 1', 'Air conditioning'),
    ('Amphitheater 2', 'Projector'), ('Amphitheater 2', 'Microphone'), ('Amphitheater 2', 'Air conditioning'),
    ('Meeting Room', 'Video conferencing'), ('Meeting Room', 'Projector'), ('Meeting Room', 'Wi-Fi')
) AS m (room_name, equipment_name)
JOIN rooms r ON r.name = m.room_name
JOIN equipment e ON e.name = m.equipment_name;
