
IF OBJECT_ID('Reviews') is null
BEGIN
    CREATE TABLE Reviews(
        id INT PRIMARY KEY IDENTITY(1,1),
        description VARCHAR(MAX),
        rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
        createdAt DATETIME,
        userId INT FOREIGN KEY REFERENCES Users(id),
        addressId INT FOREIGN KEY REFERENCES Addresses(id) ON DELETE CASCADE,
    )
END

IF OBJECT_ID('ReviewImages') IS NULL
BEGIN
    CREATE TABLE ReviewImages(
        id INT PRIMARY KEY IDENTITY(1,1),
        reviewId INT NOT NULL FOREIGN KEY REFERENCES Reviews(id) ON DELETE CASCADE,
        imagePath NVARCHAR(300) NOT NULL
    )
END