const mysql = require("mysql2"); // קריאה של מודול mysql2
let connection = null; // משתנה גלובלי לאחסון החיבור למסד הנתונים

//פונקציה ליצירה חיבור למסד הנתונים 
function getConnection() {
  if (!connection) {
    connection = mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "",
      database: "shopping_db",
    });

    connection.connect((err) => {
      if (err) {
        console.log("Error connecting to DB:", err);
      } else {
        console.log("Connected to mySQL");
      }
    });
  }
  return connection;
}
// ייצוא הפונקציה ליצירת החיבור למסד הנתונים
module.exports = { getConnection };
