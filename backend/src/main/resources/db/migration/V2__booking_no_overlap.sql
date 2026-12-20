-- PostgreSQL-only guarantee against double booking (RG2), in addition to the application check.
-- Two CONFIRMED bookings of the same room cannot overlap; adjacent slots (10:00-12:00 and 12:00-14:00) are allowed.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE bookings
    ADD CONSTRAINT bookings_no_overlap
    EXCLUDE USING gist (
        room_id WITH =,
        tstzrange(start_time, end_time) WITH &&
    )
    WHERE (status = 'CONFIRMED');
