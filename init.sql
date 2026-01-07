-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Villages
CREATE TABLE villages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Households
CREATE TABLE households (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    number VARCHAR(50) NOT NULL,
    village_id UUID NOT NULL REFERENCES villages(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Document Types
CREATE TABLE document_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Documents
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    description TEXT,
    date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- People
CREATE TABLE people (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    birth_year INT,
    gender VARCHAR(10),
    mother_id UUID REFERENCES people(id),
    father_id UUID REFERENCES people(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Relations / Junctions

-- Person <-> Village (Many-to-Many logic usually, but here maybe residents)
CREATE TABLE person_villages (
    person_id UUID REFERENCES people(id) ON DELETE CASCADE,
    village_id UUID REFERENCES villages(id) ON DELETE CASCADE,
    PRIMARY KEY (person_id, village_id)
);

-- Person <-> Household
CREATE TABLE person_households (
    person_id UUID REFERENCES people(id) ON DELETE CASCADE,
    household_id UUID REFERENCES households(id) ON DELETE CASCADE,
    PRIMARY KEY (person_id, household_id)
);

-- Document <-> Settlement (Village)
CREATE TABLE document_villages (
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    village_id UUID REFERENCES villages(id) ON DELETE CASCADE,
    PRIMARY KEY (document_id, village_id)
);

-- Document <-> Person
CREATE TABLE document_people (
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    person_id UUID REFERENCES people(id) ON DELETE CASCADE,
    PRIMARY KEY (document_id, person_id)
);


-- TEST DATA WITH 100 PEOPLE, 15 VILLAGES, 5 DOCUMENTS, 25 HOUSEHOLDS

-- Sample Users
INSERT INTO users (username, password_hash, role) VALUES 
('admin', '$2y$10$pL./S.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1', 'admin'),
('user', '$2y$10$pL./S.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1/Z.t1', 'user');

-- 15 Villages (Russian names with realistic coordinates in Kursk/Belgorod region)
INSERT INTO villages (name, latitude, longitude) VALUES 
('Красная Поляна', 51.7373, 36.1873),
('Старая Слобода', 51.8234, 36.2456),
('Новое Село', 51.6521, 36.0987),
('Зелёный Бор', 51.7892, 36.3421),
('Светлый Яр', 51.5643, 36.1254),
('Дальнее', 51.9123, 36.4567),
('Ближнее', 51.6789, 36.0123),
('Высокое', 51.8456, 36.2789),
('Нижнее', 51.5234, 36.1876),
('Верхнее', 51.7654, 36.3098),
('Лесное', 51.6321, 36.2234),
('Полевое', 51.8901, 36.1432),
('Речное', 51.7123, 36.2987),
('Горное', 51.6543, 36.3654),
('Степное', 51.8234, 36.0876);

-- 25 Households distributed across villages
INSERT INTO households (number, village_id) 
SELECT '1', id FROM villages WHERE name = 'Красная Поляна'
UNION ALL SELECT '2', id FROM villages WHERE name = 'Красная Поляна'
UNION ALL SELECT '3', id FROM villages WHERE name = 'Красная Поляна'
UNION ALL SELECT '4', id FROM villages WHERE name = 'Красная Поляна'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Старая Слобода'
UNION ALL SELECT '2', id FROM villages WHERE name = 'Старая Слобода'
UNION ALL SELECT '3', id FROM villages WHERE name = 'Старая Слобода'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Новое Село'
UNION ALL SELECT '2', id FROM villages WHERE name = 'Новое Село'
UNION ALL SELECT '3', id FROM villages WHERE name = 'Новое Село'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Зелёный Бор'
UNION ALL SELECT '2', id FROM villages WHERE name = 'Зелёный Бор'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Светлый Яр'
UNION ALL SELECT '2', id FROM villages WHERE name = 'Светлый Яр'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Дальнее'
UNION ALL SELECT '2', id FROM villages WHERE name = 'Дальнее'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Ближнее'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Высокое'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Нижнее'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Верхнее'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Лесное'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Полевое'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Речное'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Горное'
UNION ALL SELECT '1', id FROM villages WHERE name = 'Степное';

-- Document Types (Russian)
INSERT INTO document_types (name, description) VALUES 
('Перепись', 'Материалы всеобщих переписей населения'),
('Метрическая книга', 'Записи о рождениях, браках и смертях'),
('Ревизская сказка', 'Списки податного населения'),
('Исповедальная ведомость', 'Списки прихожан церкви'),
('Посемейный список', 'Посемейные списки крестьян'),
('Ревизские сказки', 'Документы ревизий населения'),
('Исповедные росписи', 'Списки исповедовавшихся прихожан'),
('Клировые ведомости', 'Сведения о церковных приходах');

-- 5 Documents (Russian)
INSERT INTO documents (title, type, date, description) VALUES 
('Первая всеобщая перепись населения Российской империи 1897', 'Перепись', '1897-01-28', 'Материалы первой всероссийской переписи населения'),
('Метрическая книга Покровской церкви 1880-1890', 'Метрическая книга', '1880-01-01', 'Записи о рождениях, браках и смертях'),
('Ревизская сказка 1858 года', 'Ревизская сказка', '1858-01-01', 'Список податного населения'),
('Исповедальная ведомость 1875', 'Исповедальная ведомость', '1875-01-01', 'Списки прихожан церкви'),
('Посемейный список 1886', 'Посемейный список', '1886-01-01', 'Посемейные списки крестьян');

-- 100 People (Russian names - 10 families of 10 people each)
INSERT INTO people (first_name, last_name, middle_name, birth_year, gender) VALUES 
-- Петровы (10 people)
('Иван', 'Петров', 'Семёнович', 1850, 'male'),
('Мария', 'Петрова', 'Ивановна', 1855, 'female'),
('Пётр', 'Петров', 'Иванович', 1875, 'male'),
('Анна', 'Петрова', 'Петровна', 1878, 'female'),
('Сергей', 'Петров', 'Петрович', 1880, 'male'),
('Екатерина', 'Петрова', 'Сергеевна', 1882, 'female'),
('Василий', 'Петров', 'Петрович', 1885, 'male'),
('Ольга', 'Петрова', 'Васильевна', 1887, 'female'),
('Николай', 'Петров', 'Васильевич', 1890, 'male'),
('Вера', 'Петрова', 'Николаевна', 1892, 'female'),
-- Ивановы (10 people)
('Дмитрий', 'Иванов', 'Александрович', 1845, 'male'),
('Александра', 'Иванова', 'Дмитриевна', 1848, 'female'),
('Михаил', 'Иванов', 'Дмитриевич', 1870, 'male'),
('Надежда', 'Иванова', 'Михайловна', 1872, 'female'),
('Алексей', 'Иванов', 'Михайлович', 1875, 'male'),
('Татьяна', 'Иванова', 'Алексеевна', 1877, 'female'),
('Фёдор', 'Иванов', 'Алексеевич', 1880, 'male'),
('Елена', 'Иванова', 'Фёдоровна', 1883, 'female'),
('Павел', 'Иванов', 'Фёдорович', 1886, 'male'),
('Любовь', 'Иванова', 'Павловна', 1888, 'female'),
-- Сидоровы (10 people)
('Григорий', 'Сидоров', 'Степанович', 1852, 'male'),
('Прасковья', 'Сидорова', 'Григорьевна', 1854, 'female'),
('Степан', 'Сидоров', 'Григорьевич', 1876, 'male'),
('Марфа', 'Сидорова', 'Степановна', 1879, 'female'),
('Илья', 'Сидоров', 'Степанович', 1882, 'male'),
('Дарья', 'Сидорова', 'Ильинична', 1885, 'female'),
('Андрей', 'Сидоров', 'Ильич', 1888, 'male'),
('Агриппина', 'Сидорова', 'Андреевна', 1890, 'female'),
('Тимофей', 'Сидоров', 'Андреевич', 1893, 'male'),
('Пелагея', 'Сидорова', 'Тимофеевна', 1895, 'female'),
-- Кузнецовы (10 people)
('Владимир', 'Кузнецов', 'Петрович', 1858, 'male'),
('София', 'Кузнецова', 'Владимировна', 1860, 'female'),
('Константин', 'Кузнецов', 'Владимирович', 1881, 'male'),
('Варвара', 'Кузнецова', 'Константиновна', 1883, 'female'),
('Борис', 'Кузнецов', 'Константинович', 1886, 'male'),
('Евдокия', 'Кузнецова', 'Борисовна', 1888, 'female'),
('Семён', 'Кузнецов', 'Борисович', 1891, 'male'),
('Аксинья', 'Кузнецова', 'Семёновна', 1893, 'female'),
('Кирилл', 'Кузнецов', 'Семёнович', 1896, 'male'),
('Матрёна', 'Кузнецова', 'Кирилловна', 1898, 'female'),
-- Смирновы (10 people)
('Яков', 'Смирнов', 'Егорович', 1855, 'male'),
('Устинья', 'Смирнова', 'Яковлевна', 1857, 'female'),
('Егор', 'Смирнов', 'Яковлевич', 1878, 'male'),
('Анастасия', 'Смирнова', 'Егоровна', 1880, 'female'),
('Захар', 'Смирнов', 'Егорович', 1883, 'male'),
('Авдотья', 'Смирнова', 'Захаровна', 1885, 'female'),
('Лука', 'Смирнов', 'Захарович', 1888, 'male'),
('Феодосия', 'Смирнова', 'Лукинична', 1890, 'female'),
('Макар', 'Смирнов', 'Лукич', 1893, 'male'),
('Ефросинья', 'Смирнова', 'Макаровна', 1895, 'female'),
-- Поповы (10 people)
('Антон', 'Попов', 'Иванович', 1860, 'male'),
('Ксения', 'Попова', 'Антоновна', 1862, 'female'),
('Роман', 'Попов', 'Антонович', 1884, 'male'),
('Зинаида', 'Попова', 'Романовна', 1886, 'female'),
('Юрий', 'Попов', 'Романович', 1889, 'male'),
('Клавдия', 'Попова', 'Юрьевна', 1891, 'female'),
('Виктор', 'Попов', 'Юрьевич', 1894, 'male'),
('Нина', 'Попова', 'Викторовна', 1896, 'female'),
('Леонид', 'Попов', 'Викторович', 1899, 'male'),
('Раиса', 'Попова', 'Леонидовна', 1901, 'female'),
-- Соколовы (10 people)
('Максим', 'Соколов', 'Фёдорович', 1857, 'male'),
('Домна', 'Соколова', 'Максимовна', 1859, 'female'),
('Артём', 'Соколов', 'Максимович', 1880, 'male'),
('Серафима', 'Соколова', 'Артёмовна', 1882, 'female'),
('Глеб', 'Соколов', 'Артёмович', 1885, 'male'),
('Зоя', 'Соколова', 'Глебовна', 1887, 'female'),
('Денис', 'Соколов', 'Глебович', 1890, 'male'),
('Лидия', 'Соколова', 'Денисовна', 1892, 'female'),
('Олег', 'Соколов', 'Денисович', 1895, 'male'),
('Галина', 'Соколова', 'Олеговна', 1897, 'female'),
-- Новиковы (10 people)
('Афанасий', 'Новиков', 'Григорьевич', 1853, 'male'),
('Мавра', 'Новикова', 'Афанасьевна', 1855, 'female'),
('Трофим', 'Новиков', 'Афанасьевич', 1877, 'male'),
('Валентина', 'Новикова', 'Трофимовна', 1879, 'female'),
('Родион', 'Новиков', 'Трофимович', 1882, 'male'),
('Александра', 'Новикова', 'Родионовна', 1884, 'female'),
('Игнат', 'Новиков', 'Родионович', 1887, 'male'),
('Фёкла', 'Новикова', 'Игнатьевна', 1889, 'female'),
('Савелий', 'Новиков', 'Игнатьевич', 1892, 'male'),
('Ульяна', 'Новикова', 'Савельевна', 1894, 'female'),
-- Морозовы (10 people)
('Никита', 'Морозов', 'Васильевич', 1856, 'male'),
('Агафья', 'Морозова', 'Никитична', 1858, 'female'),
('Елисей', 'Морозов', 'Никитич', 1879, 'male'),
('Евгения', 'Морозова', 'Елисеевна', 1881, 'female'),
('Платон', 'Морозов', 'Елисеевич', 1884, 'male'),
('Капитолина', 'Морозова', 'Платоновна', 1886, 'female'),
('Филипп', 'Морозов', 'Платонович', 1889, 'male'),
('Прасковья', 'Морозова', 'Филипповна', 1891, 'female'),
('Харитон', 'Морозов', 'Филиппович', 1894, 'male'),
('Акулина', 'Морозова', 'Харитоновна', 1896, 'female'),
-- Волковы (10 people)
('Емельян', 'Волков', 'Петрович', 1854, 'male'),
('Марина', 'Волкова', 'Емельяновна', 1856, 'female'),
('Порфирий', 'Волков', 'Емельянович', 1878, 'male'),
('Ирина', 'Волкова', 'Порфирьевна', 1880, 'female'),
('Лаврентий', 'Волков', 'Порфирьевич', 1883, 'male'),
('Таисия', 'Волкова', 'Лаврентьевна', 1885, 'female'),
('Назар', 'Волков', 'Лаврентьевич', 1888, 'male'),
('Лукерья', 'Волкова', 'Назаровна', 1890, 'female'),
('Пантелей', 'Волков', 'Назарович', 1893, 'male'),
('Христина', 'Волкова', 'Пантелеевна', 1895, 'female');

-- Link people to households (distribute 100 people across 25 households)
INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Петров' AND h.number = '1' AND v.name = 'Красная Поляна' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Иванов' AND h.number = '2' AND v.name = 'Красная Поляна' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Сидоров' AND h.number = '3' AND v.name = 'Красная Поляна' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Кузнецов' AND p.birth_year < 1890 AND h.number = '4' AND v.name = 'Красная Поляна' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Кузнецов' AND p.birth_year >= 1890 AND h.number = '1' AND v.name = 'Старая Слобода' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Смирнов' AND h.number = '2' AND v.name = 'Старая Слобода' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Попов' AND p.birth_year < 1895 AND h.number = '3' AND v.name = 'Старая Слобода' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Попов' AND p.birth_year >= 1895 AND h.number = '1' AND v.name = 'Новое Село' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Соколов' AND h.number = '2' AND v.name = 'Новое Село' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Новиков' AND h.number = '3' AND v.name = 'Новое Село' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Морозов' AND h.number = '1' AND v.name = 'Зелёный Бор' AND h.village_id = v.id;

INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p, households h, villages v 
WHERE p.last_name = 'Волков' AND h.number = '2' AND v.name = 'Зелёный Бор' AND h.village_id = v.id;

-- Distribute remaining families to other villages
INSERT INTO person_households (person_id, household_id)
SELECT p.id, h.id FROM people p CROSS JOIN households h, villages v 
WHERE p.last_name = 'Петров' AND p.birth_year > 1885 AND h.number = '1' AND v.name = 'Светлый Яр' AND h.village_id = v.id LIMIT 3;

-- Link people to villages
INSERT INTO person_villages (person_id, village_id)
SELECT p.id, v.id FROM people p, villages v WHERE v.name = 'Красная Поляна' AND p.last_name IN ('Петров', 'Иванов', 'Сидоров');

INSERT INTO person_villages (person_id, village_id)
SELECT p.id, v.id FROM people p, villages v WHERE v.name = 'Старая Слобода' AND p.last_name IN ('Кузнецов', 'Смирнов', 'Попов');

INSERT INTO person_villages (person_id, village_id)
SELECT p.id, v.id FROM people p, villages v WHERE v.name = 'Новое Село' AND p.last_name IN ('Соколов', 'Новиков');

INSERT INTO person_villages (person_id, village_id)
SELECT p.id, v.id FROM people p, villages v WHERE v.name = 'Зелёный Бор' AND p.last_name IN ('Морозов', 'Волков');

-- Link documents to multiple villages
INSERT INTO document_villages (document_id, village_id)
SELECT d.id, v.id FROM documents d, villages v 
WHERE d.title LIKE '%1897%' AND v.name IN ('Красная Поляна', 'Старая Слобода', 'Новое Село', 'Зелёный Бор', 'Светлый Яр');

INSERT INTO document_villages (document_id, village_id)
SELECT d.id, v.id FROM documents d, villages v 
WHERE d.title LIKE '%Метрическая%' AND v.name IN ('Красная Поляна', 'Старая Слобода', 'Дальнее');

INSERT INTO document_villages (document_id, village_id)
SELECT d.id, v.id FROM documents d, villages v 
WHERE d.title LIKE '%Ревизская%' AND v.name IN ('Новое Село', 'Зелёный Бор', 'Светлый Яр', 'Ближнее');

INSERT INTO document_villages (document_id, village_id)
SELECT d.id, v.id FROM documents d, villages v 
WHERE d.title LIKE '%Исповедальная%' AND v.name IN ('Красная Поляна', 'Лесное', 'Речное');

INSERT INTO document_villages (document_id, village_id)
SELECT d.id, v.id FROM documents d, villages v 
WHERE d.title LIKE '%Посемейный%' AND v.name IN ('Старая Слобода', 'Новое Село', 'Горное', 'Степное');

-- Link many people to documents (especially the 1897 census with 70+ people)
INSERT INTO document_people (document_id, person_id)
SELECT d.id, p.id FROM documents d, people p 
WHERE d.title LIKE '%1897%' AND p.last_name IN ('Петров', 'Иванов', 'Сидоров', 'Кузнецов', 'Смирнов', 'Попов', 'Соколов');

INSERT INTO document_people (document_id, person_id)
SELECT d.id, p.id FROM documents d, people p 
WHERE d.title LIKE '%Метрическая%' AND p.birth_year >= 1880 AND p.birth_year <= 1890;

INSERT INTO document_people (document_id, person_id)
SELECT d.id, p.id FROM documents d, people p 
WHERE d.title LIKE '%Ревизская%' AND p.last_name IN ('Новиков', 'Соколов', 'Кузнецов');

INSERT INTO document_people (document_id, person_id)
SELECT d.id, p.id FROM documents d, people p 
WHERE d.title LIKE '%Исповедальная%' AND p.last_name IN ('Петров', 'Иванов', 'Морозов') AND p.birth_year < 1880;

INSERT INTO document_people (document_id, person_id)
SELECT d.id, p.id FROM documents d, people p 
WHERE d.title LIKE '%Посемейный%' AND p.last_name IN ('Смирнов', 'Попов', 'Волков');
