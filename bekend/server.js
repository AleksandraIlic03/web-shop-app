const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const productsRouter = require('./routes/products');
const userRouter = require('./routes/user'); 

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

app.use('/products', productsRouter);
app.use('/user', userRouter); 

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
