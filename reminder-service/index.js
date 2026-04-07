const cron = require('node-cron');
const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'miju', // Based on application.properties
    database: 'faculty_system'
};

async function checkAndSendReminders() {
    console.log('Running daily reminder check at', new Date().toLocaleString());
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];

        // 1. Academic Calendar Reminders
        const [events] = await connection.execute('SELECT * FROM academic_calendar');
        for (const event of events) {
            const eventDate = new Date(event.event_date);
            const diffTime = eventDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 0 || diffDays === event.reminder_days_before) {
                const message = diffDays === 0 
                    ? `Today's Event: ${event.event_name} (${event.event_type})`
                    : `Upcoming Event: ${event.event_name} in ${diffDays} days`;
                
                // Fetch all faculties to notify them
                const [faculties] = await connection.execute('SELECT id FROM faculty');
                for (const faculty of faculties) {
                    await connection.execute(
                        'INSERT INTO notifications (faculty_id, message, type, is_read, timestamp) VALUES (?, ?, ?, ?, ?)',
                        [faculty.id, message, 'REMINDER', false, new Date()]
                    );
                }
            }
        }

        // 2. Assignment Reminders
        const [assignments] = await connection.execute('SELECT * FROM assignments WHERE status != "COMPLETED"');
        for (const assignment of assignments) {
            const subDate = new Date(assignment.submission_date);
            const diffTime = subDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 0 || diffDays === 1) {
                const message = diffDays === 0
                    ? `Assignment "${assignment.title}" is due TODAY!`
                    : `Assignment "${assignment.title}" is due tomorrow!`;
                    
                await connection.execute(
                    'INSERT INTO notifications (faculty_id, message, type, is_read, timestamp) VALUES (?, ?, ?, ?, ?)',
                    [assignment.faculty_id, message, 'REMINDER', false, new Date()]
                );
            }
        }

        // 3. Attendance Reminder
        // Check if today's attendance is marked for all faculty
        const [faculties] = await connection.execute('SELECT id FROM faculty WHERE role = "faculty"');
        for (const faculty of faculties) {
            const [logs] = await connection.execute(
                'SELECT * FROM attendance_logs WHERE faculty_id = ? AND date = ?',
                [faculty.id, todayStr]
            );
            
            if (logs.length === 0) {
                await connection.execute(
                    'INSERT INTO notifications (faculty_id, message, type, is_read, timestamp) VALUES (?, ?, ?, ?, ?)',
                    [faculty.id, 'Reminder: Please mark your attendance for today.', 'REMINDER', false, new Date()]
                );
            }
        }

        console.log('Reminder check completed.');
    } catch (error) {
        console.error('Error in reminder service:', error);
    } finally {
        if (connection) await connection.end();
    }
}

// Schedule task to run every day at 8 AM
cron.schedule('0 8 * * *', () => {
    checkAndSendReminders();
});

// Run once on start for testing
checkAndSendReminders();

console.log('Reminder Service Started. Scheduled to run daily at 8 AM.');
