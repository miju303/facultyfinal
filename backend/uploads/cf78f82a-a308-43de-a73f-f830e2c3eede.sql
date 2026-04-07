-- Create the database
CREATE DATABASE IF NOT EXISTS tutoringdb5;

-- Use the database
USE tutoringdb5;

-- Create the sessions table
CREATE TABLE IF NOT EXISTS sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_name VARCHAR(100) NOT NULL,
    subject VARCHAR(50) NOT NULL,
    session_date DATE NOT NULL,
    session_time TIME NOT NULL
);
select * from sessions;