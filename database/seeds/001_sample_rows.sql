INSERT INTO db_test (message)
SELECT 'sample-row-from-seed'
WHERE NOT EXISTS (
  SELECT 1 FROM db_test WHERE message = 'sample-row-from-seed'
);
