  -- GalaTayo schema and synthetic destination catalog. Accounts are provisioned locally.
  CREATE TABLE IF NOT EXISTS users (
    userId INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    passwordHash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('traveler', 'admin')),
    dateRegistered DATETIME NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS destination_categories (
    categoryId INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    categoryName VARCHAR(80) NOT NULL UNIQUE,
    description VARCHAR(255)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS destinations (
    destinationId INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    categoryId INT NOT NULL,
    destinationName VARCHAR(100) NOT NULL,
    description VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    cityMunicipality VARCHAR(100) NOT NULL,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    openingTime TIME,
    closingTime TIME,
    estimatedCost DECIMAL(10,2) NOT NULL CHECK (estimatedCost >= 0),
    INDEX ix_destination_city (cityMunicipality),
    CONSTRAINT fk_destination_category FOREIGN KEY (categoryId) REFERENCES destination_categories(categoryId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS itineraries (
    itineraryId INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    itineraryName VARCHAR(150) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    totalBudget DECIMAL(10,2) NOT NULL CHECK (totalBudget >= 0),
    dateCreated DATETIME NOT NULL,
    CHECK (endDate >= startDate),
    CONSTRAINT fk_itinerary_user FOREIGN KEY (userId) REFERENCES users(userId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS itinerary_details (
    detailId INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    itineraryId INT NOT NULL,
    destinationId INT NOT NULL,
    visitDate DATE NOT NULL,
    arrivalTime TIME NOT NULL,
    departureTime TIME NOT NULL,
    visitOrder INT NOT NULL CHECK (visitOrder > 0),
    estimatedExpense DECIMAL(10,2) NOT NULL CHECK (estimatedExpense >= 0),
    notes VARCHAR(500),
    CHECK (departureTime > arrivalTime),
    CONSTRAINT uq_visit_order UNIQUE (itineraryId, visitOrder),
    CONSTRAINT fk_detail_itinerary FOREIGN KEY (itineraryId) REFERENCES itineraries(itineraryId) ON DELETE CASCADE,
    CONSTRAINT fk_detail_destination FOREIGN KEY (destinationId) REFERENCES destinations(destinationId)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  INSERT INTO destination_categories (categoryId, categoryName, description) VALUES
    (1, 'Nature', 'Demo outdoor attractions'),
    (2, 'Culture', 'Demo history and art'),
    (3, 'Food', 'Demo food stops')
  ON DUPLICATE KEY UPDATE categoryId = categoryId;

  INSERT INTO destinations (destinationId, categoryId, destinationName, description, address, cityMunicipality, openingTime, closingTime, estimatedCost) VALUES
    (1, 1, 'Demo Ridge Garden', 'Synthetic garden for classroom testing.', 'Demo Ridge', 'Tagaytay', '08:00:00', '16:00:00', 120),
    (2, 2, 'Demo Heritage Hall', 'Synthetic exhibit for classroom testing.', 'Demo Plaza', 'Tagaytay', '10:00:00', '16:00:00', 80),
    (3, 3, 'Demo Market Stop', 'Synthetic food stop for classroom testing.', 'Demo Market', 'Tagaytay', '11:00:00', '18:00:00', 250),
    (4, 1, 'Demo Coffee Trail', 'Synthetic walking stop for classroom testing.', 'Demo Trail', 'Amadeo', '08:00:00', '17:00:00', 50),
    (5, 1, 'Demo Dawn View', 'Synthetic sunrise stop for classroom testing.', 'Demo Hill', 'Tagaytay', '07:00:00', '09:00:00', 60)
  ON DUPLICATE KEY UPDATE destinationId = destinationId;
