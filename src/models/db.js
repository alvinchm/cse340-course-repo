import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DB_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

let db = null;

if (process.env.NODE_ENV && process.env.NODE_ENV.toLowerCase().includes('dev')) {
    db = {
        async query(text, params) {
            try {
                const res = await pool.query(text, params);
                if (process.env.ENABLE_SQL_LOGGING === 'true') {
                    console.log('Executed query:', { text });
                }
                return res;
            } catch (error) {
                console.error('Error in query:', { text });
                throw error;
            }
        }
    };
} else {
    db = pool;
}

const testConnection = async () => {
    try {
        const res = await db.query('SELECT NOW() as current_time');
        console.log('Database connection successful:', res.rows[0].current_time);
        return true;
    } catch (error) {
        console.error('Database connection failed:', error.message);
        throw error;
    }
};

export default db;
export { testConnection };