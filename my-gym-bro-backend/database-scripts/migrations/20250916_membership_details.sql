IF COL_LENGTH('Gyms', 'membership_details') IS NULL
BEGIN
	ALTER TABLE dbo.Gyms
	ADD membership_details TEXT
END