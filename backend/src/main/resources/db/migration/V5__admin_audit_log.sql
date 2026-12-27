-- Journal of administrative actions (who changed what) + index used by admin bookings supervision

CREATE TABLE admin_audit_log (
    id          BIGSERIAL    PRIMARY KEY,
    admin_email VARCHAR(255) NOT NULL,
    action      VARCHAR(40)  NOT NULL,
    target_type VARCHAR(30)  NOT NULL,
    target_id   VARCHAR(60),
    details     VARCHAR(500),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_admin_audit_log_created_at ON admin_audit_log (created_at DESC);
CREATE INDEX idx_bookings_start_time ON bookings (start_time);
CREATE INDEX idx_bookings_status_start ON bookings (status, start_time);
