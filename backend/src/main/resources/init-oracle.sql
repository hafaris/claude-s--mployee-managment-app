-- Run this as SYSDBA to create the schema user
-- sqlplus sys/yourpassword@localhost:1521/XE as sysdba

CREATE USER employee_mgmt IDENTIFIED BY employee123;
GRANT CONNECT, RESOURCE, UNLIMITED TABLESPACE TO employee_mgmt;

-- Sequences are auto-created by Hibernate (spring.jpa.hibernate.ddl-auto=update)
-- But if you need to create them manually:
-- CREATE SEQUENCE EM_USER_SEQ       START WITH 1 INCREMENT BY 1;
-- CREATE SEQUENCE EM_TEAM_SEQ       START WITH 1 INCREMENT BY 1;
-- CREATE SEQUENCE EM_TEAM_MEMBER_SEQ START WITH 1 INCREMENT BY 1;
-- CREATE SEQUENCE EM_TASK_SEQ       START WITH 1 INCREMENT BY 1;

-- Optional: seed admin user (password = "admin123" bcrypt-hashed)
-- INSERT INTO EM_USERS (ID, USERNAME, EMAIL, PASSWORD, FULL_NAME, ROLE, IS_ACTIVE, CREATED_AT)
-- VALUES (EM_USER_SEQ.NEXTVAL, 'admin', 'admin@company.com',
--   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH',
--   'System Admin', 'ADMIN', 1, SYSDATE);
-- COMMIT;
