// --- 1. INITIALIZE ENVIRONMENT VARIABLES FIRST ---
const dotenv = require('dotenv');
dotenv.config();

//  TEMPORARY DIAGNOSTIC LOGGER
console.log("===  ENV VARIABLE SANITY CHECK ===");
console.log("CLOUDINARY_CLOUD_NAME:", process.env.CLOUDINARY_CLOUD_NAME ? "✅ Loaded" : "❌ NOT FOUND");
console.log("CLOUDINARY_API_KEY:", process.env.CLOUDINARY_API_KEY ? "✅ Loaded" : "❌ NOT FOUND");
console.log("CLOUDINARY_API_SECRET:", process.env.CLOUDINARY_API_SECRET ? "✅ Loaded" : "❌ NOT FOUND");
console.log("====================================");

// --- 2. NOW IMPORT DEPENDENCIES ---
const express = require('express');
const cors = require('cors'); 
const http = require('http'); 
const { Server } = require('socket.io'); 
const { sequelize, connectDB } = require('./config/database');
const { User, Item, Message } = require('./models'); 
const itemRoutes = require('./routes/itemRoutes');
const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messageRoutes'); 
const upload = require('./config/cloudinary'); 
const negotiationRoutes = require('./routes/negotiationRoutes');
const app = express();
const server = http.createServer(app); 
const cartRoutes = require('./routes/cartRoutes');

// 1. FIXED SOCKET.IO CORS: Allowed both Port 5173 (Vite) and Port 3000 (Legacy/Admin testing)
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000", /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:5173$/],
    methods: ["GET", "POST","PUT"],
    credentials: true 
  }
});

// Makes `io` reachable from routes via req.app.get('io') (the item routes broadcast live counts with it)
app.set('io', io);

// --- 3. GLOBAL MIDDLEWARE ---
// 2. FIXED EXPRESS CORS: Opened access parameters explicitly for your current Vite application environment
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000", /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:5173$/],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Mount negotiation tracking routes to baseline API endpoints
app.use('/api/negotiations', negotiationRoutes);

//  REMOVED: app.use(upload.any()); 
// It is removed from here because global file stream multi-part parsing blocks or wipes raw application/json text fields!
// Instead, you should add "upload.any()" or "upload.single('image')" inside your routes/itemRoutes.js explicitly for files.

// --- 4. SAFE REQUEST LOGGER ---
app.use((req, res, next) => {
  console.log(`\n============== [${new Date().toLocaleTimeString()}] ${req.method} to ${req.url} ==============`);
  if (req.body && Object.keys(req.body).length > 0) {
    try {
      console.log(" Safe Body Payload:", JSON.stringify(req.body, null, 2));
    } catch (e) {
      console.log(" Payload format complex, structural keys:", Object.keys(req.body));
    }
  }
  next();
});

// --- 4.5 SOCKET.IO REAL-TIME LOGIC ---
io.on('connection', (socket) => {
  console.log(` New Real-Time Connection: ${socket.id}`);

  // Room logic for specific items
  socket.on('join_chat', (itemId) => {
    socket.join(`item_${itemId}`);
    console.log(`👤 User joined chat room for Item ID: ${itemId}`);
  });

  // Handling incoming messages with DATABASE PERSISTENCE
  socket.on('send_message', async (data) => {
    try {
      // 1. Save message to PostgreSQL
      const savedMessage = await Message.create({
        senderId: data.senderId,
        receiverId: data.receiverId,
        itemId: data.itemId,
        content: data.content
      });

      console.log(` Message saved to DB! ID: ${savedMessage.id}`);
      
      // 2. Broadcast the saved version (includes timestamp) to the room
      io.to(`item_${data.itemId}`).emit('receive_message', savedMessage);
      
    } catch (error) {
      console.error(" Socket Database Error:", error.message); 
      socket.emit('error', { message: "Could not save message." });
    }
  });

  socket.on('disconnect', () => {
    console.log(` User disconnected: ${socket.id}`);
  });
});

// --- 5. ROUTES ---
app.use('/api/users', userRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/suppliers', require('./routes/supplierRoutes'));
app.use('/api/alerts', require('./routes/alertRoutes')); // price drop alerts, watchlist, deals
app.use('/api/messages', messageRoutes); 
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/cart', cartRoutes); // Connects it to your global /api layout

app.get('/', (req, res) => {
  res.send('Proxitrade API with Real-Time Chat is running... ');
});

// --- 5.5 GLOBAL ERROR HANDLING MIDDLEWARE ---
app.use((err, req, res, next) => {
  console.error(" GLOBAL EXPRESS ERROR CAUGHT:", err.message);

  // Turn low-level upload errors into messages a person can act on
  let status = err.status || err.statusCode || 500;
  let message = null;
  const raw = String(err.message || (err.error && err.error.message) || '');

  if (err.name === 'MulterError') {
    status = 400;
    const field = err.field || 'images';
    message = {
      LIMIT_FILE_SIZE: 'One of your photos is too large. Each photo must be under 5MB.',
      LIMIT_FILE_COUNT: 'Too many photos. You can upload up to 5 photos per listing.',
      LIMIT_UNEXPECTED_FILE: `You can upload at most 5 photos per listing (unexpected file in "${field}").`,
    }[err.code] || `Photo upload problem: ${raw}`;
  } else if (/invalid image file|unsupported|format|not allowed|invalid extension/i.test(raw)) {
    status = 400;
    message = 'One of the files is not a supported image. Please upload JPG, PNG or WEBP photos only.';
  } else if (/file size|too large|entity too large/i.test(raw) || err.type === 'entity.too.large') {
    status = 413;
    message = 'The upload is too large. Each photo must be under 5MB.';
  } else if (/cloudinary|api[_ ]key|cloud_name|signature/i.test(raw)) {
    status = 502;
    message = 'The image storage service rejected the upload. Please try again, or try a different photo.';
  }

  return res.status(status).json({
    message: message || (status >= 500 ? 'Something went wrong on the server while processing your request.' : raw || 'Request could not be processed.'),
    error: raw || 'Unknown internal error',
  });
});

// --- 6. SERVER START LOGIC ---
const startServer = async () => {
  try {
    await connectDB();
    await sequelize.sync({ alter: true }); 
    console.log('Database tables & associations synced! ');
    // Give older listings (posted before categories existed) a category
    try {
      const filled = await require('./utils/categorize').backfillCategories(Item);
      if (filled) console.log(`Categories filled in for ${filled} older listing(s).`);
    } catch (e) { console.error('Category backfill skipped:', e.message); }

    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`Server running with WebSockets on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start the server:', error);
  }
};

startServer();