require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const initSocket = require('./sockets/socketManager');

const PORT = process.env.PORT || 5000;


connectDB();


const server = http.createServer(app);


initSocket(server);

server.listen(PORT, () => {
  console.log(`\n GridWar server running on port ${PORT}`);
  console.log(`   Mode: ${process.env.NODE_ENV}`);
  console.log(`   Client: ${process.env.CLIENT_URL}\n`);
});
