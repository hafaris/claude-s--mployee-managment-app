-- Add per-team task number and completion timestamp to EM_TASKS
-- Run this as the employee_mgmt user before starting the application

ALTER TABLE EM_TASKS ADD (TEAM_TASK_NUMBER NUMBER DEFAULT 0 NOT NULL);
ALTER TABLE EM_TASKS ADD (COMPLETED_AT TIMESTAMP);

-- Back-fill existing rows: assign sequential numbers per team ordered by creation date
MERGE INTO EM_TASKS t
USING (
    SELECT ID,
           ROW_NUMBER() OVER (PARTITION BY TEAM_ID ORDER BY CREATED_AT, ID) AS RN
    FROM EM_TASKS
) src ON (t.ID = src.ID)
WHEN MATCHED THEN UPDATE SET t.TEAM_TASK_NUMBER = src.RN;

COMMIT;
