-- Demo bookings so that the weekly schedule is not empty (development and demonstration only).
-- Dates are relative to the day the migration runs, expressed in the campus time zone.

INSERT INTO bookings (room_id, user_id, start_time, end_time, purpose, status)
SELECT r.id,
       u.id,
       ((d.today + v.day_offset) + v.start_at) AT TIME ZONE 'Africa/Casablanca',
       ((d.today + v.day_offset) + v.end_at)   AT TIME ZONE 'Africa/Casablanca',
       v.purpose,
       'CONFIRMED'
FROM (SELECT (now() AT TIME ZONE 'Africa/Casablanca')::date AS today) AS d,
     (VALUES
        ('Amphitheater 1', 'staff@usms.ac.ma',   1, TIME '10:00', TIME '12:00', 'Software Engineering - lecture'),
        ('Classroom A101', 'staff@usms.ac.ma',   1, TIME '14:00', TIME '16:00', 'Databases - tutorial'),
        ('Lab Info 1',     'staff@usms.ac.ma',   2, TIME '08:00', TIME '10:00', 'Web development - lab session'),
        ('Amphitheater 1', 'staff@usms.ac.ma',   3, TIME '14:00', TIME '16:00', 'DevOps - lecture'),
        ('Meeting Room',   'admin@usms.ac.ma',   2, TIME '09:00', TIME '10:30', 'Project steering meeting'),
        ('Study Room 1',   'student@usms.ac.ma', 1, TIME '16:00', TIME '18:00', 'Group revision')
     ) AS v (room_name, user_email, day_offset, start_at, end_at, purpose)
JOIN rooms r ON r.name = v.room_name
JOIN users u ON u.email = v.user_email;
