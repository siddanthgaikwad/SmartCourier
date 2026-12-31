-- Run once on an existing delivery_db created before the VARCHAR entity change.
-- Hibernate ddl-auto:update never alters an existing MySQL ENUM column, so a
-- new enum value fails with ERROR 1265 (data truncated for column ...).
-- db/seed/seed.sql runs the same statements, so seeding also repairs the schema.
USE delivery_db;
ALTER TABLE delivery MODIFY COLUMN payment_method VARCHAR(32) NULL;
ALTER TABLE delivery MODIFY COLUMN payment_status VARCHAR(32) NULL;
ALTER TABLE delivery MODIFY COLUMN status VARCHAR(32) NULL;
ALTER TABLE invoice MODIFY COLUMN payment_method VARCHAR(32) NOT NULL;
ALTER TABLE invoice MODIFY COLUMN payment_status VARCHAR(32) NOT NULL;
UPDATE delivery SET payment_method='PAY_NOW' WHERE payment_method IN ('UPI','CARD');
UPDATE invoice SET payment_method='PAY_NOW' WHERE payment_method IN ('UPI','CARD');
