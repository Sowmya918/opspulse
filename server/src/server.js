require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const port = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(port, () => console.log(`OpsPulse API listening on port ${port}`));
}).catch((error) => {
  console.error('Database connection failed:', error.message);
  process.exit(1);
});
