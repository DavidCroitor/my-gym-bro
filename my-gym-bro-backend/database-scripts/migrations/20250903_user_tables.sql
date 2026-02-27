if OBJECT_ID('Roles') is null
BEGIN
	CREATE TABLE Roles(
		id INT PRIMARY KEY IDENTITY(1,1),
		name varchar(50) NOT NULL UNIQUE CHECK(name IN ('admin', 'user', 'sala'))
	);
	insert into Roles(name) values('admin'), ('user'), ('sala')
END

if OBJECT_ID('Users') is null
CREATE TABLE Users(
	id INT PRIMARY KEY IDENTITY (1,1),
	parola VARCHAR(100) NOT NULL,
	email VARCHAR(100) NOT NULL UNIQUE,
	roleId INT FOREIGN KEY REFERENCES Roles(id)
);


