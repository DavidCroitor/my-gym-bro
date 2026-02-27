
CREATE FUNCTION dbo.randomReviewAdjective(@RandomNumber INT)
RETURNS NVARCHAR(100) AS
BEGIN
    DECLARE @Result NVARCHAR(100);

    SET @Result =
        CASE @RandomNumber
            WHEN 1 THEN 'great'
            WHEN 2 THEN 'amazing'
            WHEN 3 THEN 'excellent'
            WHEN 4 THEN 'good'
            WHEN 5 THEN 'average'
            WHEN 6 THEN 'bad'
            WHEN 7 THEN 'terrible'
            WHEN 8 THEN 'disappointing'
            ELSE 'good'
        END;
    
    RETURN @Result;
END;
GO


CREATE FUNCTION dbo.randomReviewAspect(@RandomNumber INT)
RETURNS NVARCHAR(100) AS
BEGIN
    DECLARE @Result NVARCHAR(100);

    SET @Result =
        CASE @RandomNumber
            WHEN 1 THEN 'staff'
            WHEN 2 THEN 'facilities'
            WHEN 3 THEN 'location'
            WHEN 4 THEN 'equipment'
            WHEN 5 THEN 'trainers'
            WHEN 6 THEN 'price'
            ELSE 'gym'
        END;
    
    RETURN @Result;
END;
GO

CREATE PROCEDURE InsertReviews
AS
    INSERT INTO Reviews (addressId, userId, description, rating, createdAt)
    SELECT
        a.id AS addressId,
        u.id AS userId,
        CONCAT(dbo.randomReviewAdjective(ABS(CHECKSUM(NEWID()))%8 + 1), ' ', dbo.randomReviewAspect(ABS(CHECKSUM(NEWID()))%6 + 1)) AS description,
        ABS(CHECKSUM(NEWID()))%5 + 1 AS rating,
        DATEADD(DAY, -FLOOR(RAND(CHECKSUM(NEWID())) * 90), GETDATE()) AS createdAt
    FROM Addresses a
    CROSS JOIN Users u
GO

INSERT INTO Users(email, parola, roleId) VALUES
    ('admin', 'admin', 1);

INSERT INTO Users(email, parola, roleId) VALUES
    ('18gym@gmail.com', 'parola123', 3),
    ('base@gmail.com', 'parola123', 3),
    ('revo_worldclass@gmail.com', 'parola123', 3);

INSERT INTO Users(email, parola, roleId) VALUES
    ('user1@gmail.com', 'parola123', 2),
    ('user2@gmail.com', 'parola123', 2),
    ('user3@gmail.com', 'parola123', 2),
    ('user4@gmail.com', 'parola123', 2),
    ('user5@gmail.com', 'parola123', 2),
    ('user6@gmail.com', 'parola123', 2),
    ('user7@gmail.com', 'parola123', 2),
    ('user8@gmail.com', 'parola123', 2),
    ('user9@gmail.com', 'parola123', 2),
    ('user10@gmail.com', 'parola123', 2);

INSERT INTO Gyms(website, name, userId, membership_details) VALUES
    ('https://18gym.ro/', '18Gym',
        (SELECT id FROM Users WHERE email = '18gym@gmail.com'),
        '<p><strong>Abonament lunar: </strong><span style="color: rgb(220, 20, 60);">180</span></p>
         <p><strong>Abonament anual: </strong><span style="color: rgb(0, 128, 0);">1600</span></p>'),
    ('https://www.basestudio.ro/', 'BASE',
        (SELECT id FROM Users WHERE email = 'base@gmail.com'),
        '<p><strong>Abonament lunar: </strong><span style="color: rgb(199, 21, 133);">200</span></p>
         <p><strong>Abonament VIP: </strong><span style="color: rgb(0, 191, 255);">600</span></p>'),
    ('https://www.revofitnessclub.ro/', 'REVO Fitness Club',
        (SELECT id FROM Users WHERE email = 'revo_worldclass@gmail.com'),
        '<p><strong>Abonament normal: </strong><span style="color: rgb(29, 118, 219);">250</span></p>
         <p><strong>Abonament special: </strong><span style="color: rgb(29, 118, 219);">500</span></p>'),
    ('https://www.worldclass.ro/', 'World Class',
        (SELECT id FROM Users WHERE email = 'revo_worldclass@gmail.com'),
        '<p><strong>Abonament anual: </strong><span style="color: rgb(255, 140, 0);">1500</span></p>
         <p><strong>Abonament normal: </strong><span style="color: rgb(138, 43, 226);">160</span></p>');

DECLARE @gym18 INT;
DECLARE @gymBase INT;
DECLARE @gymRevo INT;
DECLARE @gymWorld INT;

SET @gym18 = (SELECT id FROM Gyms WHERE name = '18Gym');
SET @gymBase = (SELECT id FROM Gyms WHERE name = 'BASE');
SET @gymRevo = (SELECT id FROM Gyms WHERE name = 'REVO Fitness Club');
SET @gymWorld = (SELECT id FROM Gyms WHERE name = 'World Class');

INSERT INTO Addresses(street, nr, gymsId) VALUES
    ('Taberei', 4, @gym18),
    ('Bulevardul Muncii', '15', @gym18),
    ('Galati', 6, @gym18),
    ('Erkel Ferenc', 2, @gym18),
    ('Tudor Vladimirescu', 22, @gym18);

INSERT INTO Addresses(street, nr, gymsId) VALUES
    ('Henri Barbusse', '59', @gymBase);

INSERT INTO Addresses(street, nr, gymsId) VALUES
    ('Berariei', 6, @gymRevo),
    ('Augustin Presecan', 2, @gymRevo),
    ('Calea Dorobantilor', 105, @gymRevo);

INSERT INTO Addresses(street, nr, gymsId) VALUES
    ('Calarasilor', 1, @gymWorld),
    ('Scortarilor', 10, @gymWorld),
    ('Alexandru Vaida Voevod', 53, @gymWorld);


EXEC InsertReviews;
EXEC InsertReviews;
EXEC InsertReviews;


DROP FUNCTION dbo.randomReviewAdjective;
DROP FUNCTION dbo.randomReviewAspect;
DROP PROCEDURE InsertReviews;