-- SmartCampus schema (users, rooms, equipment, bookings, security journal)

CREATE TABLE users (
    id              BIGSERIAL    PRIMARY KEY,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(100) NOT NULL,
    role            VARCHAR(20)  NOT NULL,
    active          BOOLEAN      NOT NULL DEFAULT TRUE,
    failed_attempts INTEGER      NOT NULL DEFAULT 0,
    locked_until    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_email_lowercase CHECK (email = lower(email)),
    CONSTRAINT ck_users_role CHECK (role IN ('STUDENT', 'STAFF', 'ADMIN')),
    CONSTRAINT ck_users_failed_attempts CHECK (failed_attempts >= 0)
);

CREATE TABLE equipment (
    id   BIGSERIAL    PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    CONSTRAINT uq_equipment_name UNIQUE (name)
);

CREATE TABLE rooms (
    id           BIGSERIAL     PRIMARY KEY,
    name         VARCHAR(100)  NOT NULL,
    building     VARCHAR(100)  NOT NULL,
    floor_number INTEGER       NOT NULL DEFAULT 0,
    capacity     INTEGER       NOT NULL,
    room_type    VARCHAR(20)   NOT NULL,
    description  VARCHAR(1000),
    active       BOOLEAN       NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_rooms_building_name UNIQUE (building, name),
    CONSTRAINT ck_rooms_capacity CHECK (capacity > 0),
    CONSTRAINT ck_rooms_type CHECK (room_type IN ('STUDY_ROOM', 'LAB', 'CLASSROOM', 'AMPHITHEATER'))
);

CREATE TABLE room_equipment (
    room_id      BIGINT NOT NULL REFERENCES rooms (id) ON DELETE CASCADE,
    equipment_id BIGINT NOT NULL REFERENCES equipment (id) ON DELETE CASCADE,
    PRIMARY KEY (room_id, equipment_id)
);

CREATE TABLE bookings (
    id            BIGSERIAL    PRIMARY KEY,
    room_id       BIGINT       NOT NULL REFERENCES rooms (id),
    user_id       BIGINT       NOT NULL REFERENCES users (id),
    start_time    TIMESTAMPTZ  NOT NULL,
    end_time      TIMESTAMPTZ  NOT NULL,
    purpose       VARCHAR(255),
    status        VARCHAR(20)  NOT NULL DEFAULT 'CONFIRMED',
    cancel_reason VARCHAR(500),
    series_id     UUID,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_bookings_interval CHECK (end_time > start_time),
    CONSTRAINT ck_bookings_status CHECK (status IN ('CONFIRMED', 'CANCELLED'))
);

CREATE INDEX idx_bookings_room_time ON bookings (room_id, start_time, end_time);
CREATE INDEX idx_bookings_user_time ON bookings (user_id, start_time);

CREATE TABLE security_events (
    id         BIGSERIAL    PRIMARY KEY,
    user_email VARCHAR(255) NOT NULL,
    event_type VARCHAR(30)  NOT NULL,
    message    VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT ck_security_events_type CHECK (event_type IN ('LOGIN_FAILED', 'ACCOUNT_LOCKED'))
);

CREATE INDEX idx_security_events_created_at ON security_events (created_at DESC);
