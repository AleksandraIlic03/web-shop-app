require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const productsRouter = require('./routes/products');
const userRouter = require('./routes/user'); 
const reviewsRouter = require('./routes/reviews');
const offerRouter = require('./routes/offer');
const reportRoutes = require('./routes/reportRoutes');
const categoryRoutes = require('./routes/categories');
const checkUserBlocked = require('./middleware/checkUserBlocked');
const multer = require('multer');
const path = require('path');


const app = express();
const PORT = 3000;

app.use(cors());

// Povećaj limit za JSON zahteve
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(express.json({ limit: '50mb' }));

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, 'data/imagesOfProducts/')
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
    }
  });
  
  const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, 
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|webp/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedTypes.test(file.mimetype);
      
      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Samo slike su dozvoljene!'));
      }
    }
  });
  
  app.use('/data/imagesOfProducts', express.static('data/imagesOfProducts'));
  app.use('/data/reportImages', express.static(path.join(__dirname, 'data/reportImages')));

  app.post('/api/upload-image', upload.single('image'), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Slika nije uploadovana' });
      }
      const imagePath = `/data/imagesOfProducts/${req.file.filename}`;
      res.json({ success: true, image: imagePath });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

// Middleware za proveru blokiranih korisnika (primenjuje se na sve rute osim login/register)
app.use(checkUserBlocked);

// REGISTRUJ RUTE
app.use('/products', productsRouter);
app.use('/user', userRouter); 
app.use('/reviews', reviewsRouter);
app.use('/offers', offerRouter);
app.use('/api', reportRoutes);
app.use('/api/categories', categoryRoutes);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));