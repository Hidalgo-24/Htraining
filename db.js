const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',        // seu usuário do pgAdmin
    host: 'localhost',
    database: 'htraining',   // nome do seu banco
    password: 'admin',   // senha do postgres
    port: 5432,
});

module.exports = pool;