const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/user').User;

// Serialize user (save ID to session)
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// Deserialize user (get user from DB by ID)
passport.deserializeUser((id, done) => {
    User.findById(id).then(user => {
        done(null, user);
    }).catch(err => done(err));
});

// Google Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "https://assignment3-movie-track.onrender.com/auth/google/callback"
},
    async (accessToken, refreshToken, profile, done) => {
        // Check if user already exists in DB
        let currentUser = await User.findOne({ googleId: profile.id });
        if (currentUser) {
            return done(null, currentUser);
        } else {
            // If not, create a new user
            let newUser = new User({
                googleId: profile.id,
                displayName: profile.displayName,
                email: profile.emails[0].value
            });
            await newUser.save();
            return done(null, newUser);
        }
    }
));

// GitHub Strategy
passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "https://assignment3-movie-track.onrender.com/auth/github/callback"
},
    async (accessToken, refreshToken, profile, done) => {
        let currentUser = await User.findOne({ githubId: profile.id });
        if (currentUser) {
            return done(null, currentUser);
        } else {
            let newUser = new User({
                githubId: profile.id,
                displayName: profile.displayName || profile.username,
                email: profile.emails && profile.emails[0] ? profile.emails[0].value : ''
            });
            await newUser.save();
            return done(null, newUser);
        }
    }
));