const mysql = require('mysql2');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'unimayor'
};

const db = mysql.createConnection(dbConfig);

db.connect((err)=>{
    if(err){
        console.error(" Error de conexión:", err);
        return;
    }

    console.log(" Conectado a MySQL (unimayor)");
});

module.exports = db;