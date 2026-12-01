//import required third party modules and node.js
let express = require('express');
let mongoose = require('mongoose');
let path = require('path');
let session = require('express-session');
let passport = require('passport');

//load variables from the .env
require('dotenv').config();

//create express app
let app = express();

//tell express to use ejs for the web page
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

//allow the app read data from html 
app.use(express.urlencoded({ extended: true }));

//setup session (needed for login)
app.use(session({
    secret: process.env.SESSION_SECRET,
    saveUninitialized: false,
    resave: false,
    proxy: true,
    cookie: { secure: false }
}));

//import and initialize passport config
require('./config/passport');
app.use(passport.initialize());
app.use(passport.session());

//make displayName available to all EJS files so the navbar can show "Welcome, Name"
app.use((req, res, next) => {
    res.locals.displayName = req.user ? req.user.displayName : '';
    next();
});

//connect to mongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected Successfully'))
    .catch(err => console.log('MongoDB Connection Error:', err));

//bring in the movies.js and auth.js
let moviesRouter = require('./routes/movies');
let authRouter = require('./routes/auth');

//use the routers
app.use('/movies', moviesRouter);
app.use('/auth', authRouter);

//create home page route
app.get('/', (req, res) => {
    res.render('home', { title: 'Home' }); 
});

//port num and start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});