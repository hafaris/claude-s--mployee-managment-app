-- Connect as SYSDBA first:
-- sqlplus sys/YOUR_SYS_PASSWORD@localhost:1521/XE as sysdba

-- Create the application schema user
CREATE USER employee_mgmt IDENTIFIED BY employee123
  DEFAULT TABLESPACE USERS
  TEMPORARY TABLESPACE TEMP
  QUOTA UNLIMITED ON USERS;

-- Grant required privileges
GRANT CONNECT TO employee_mgmt;
GRANT RESOURCE TO employee_mgmt;
GRANT CREATE SESSION TO employee_mgmt;
GRANT CREATE TABLE TO employee_mgmt;
GRANT CREATE SEQUENCE TO employee_mgmt;
GRANT CREATE VIEW TO employee_mgmt;
GRANT UNLIMITED TABLESPACE TO employee_mgmt;

-- Verify
SELECT username, account_status FROM dba_users WHERE username = 'EMPLOYEE_MGMT';
