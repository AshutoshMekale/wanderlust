if(process.env.NODE_ENV!=="production"){
require("dotenv").config();
console.log("NODE_ENV:", process.env.NODE_ENV);
console.log("ATLASDB_URL:", process.env.ATLASDB_URL);
}



const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError");


const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user");

const listingRouter = require("./routes/listing");
const reviewRouter = require("./routes/review");
const userRouter = require("./routes/user");

const app = express();

// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl=process.env.ATLASDB_URL;



async function main() {
    await mongoose.connect(dbUrl);
    console.log("Connected to DB");
}

main().catch((err) => console.log(err));

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

store.on("error",(err)=>{
    console.log("ERROR in MONGO SESSION STORE",err);
});
const sessionOptions = {
    store,
    secret: "mysupersecretcode",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};


app.use(session(sessionOptions));
app.use(flash());

// Passport
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash Messages
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// Home Route
app.get("/", (req, res) => {
    res.redirect("/listings");
});

// Demo User
//app.get("/demouser", async (req, res) => {
 //   const fakeUser = new User({
 //       email: "student@gmail.com",
 //       username: "student",
  ////  });

//const registeredUser = await User.register(fakeUser, "helloworld");
 //   res.send(registeredUser);
//});

// Routers
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// 404
app.use((req, res, next) => {
      console.log("404 Route:", req.originalUrl);
    next(new ExpressError(404, "Page Not Found"));
});
// Error Handler
app.use((err, req, res, next) => {
    console.error(err);   // <-- Add this

    const { statusCode = 500, message = "Something went wrong" } = err;

    res.status(statusCode).render("error", {
        err: {
            statusCode,
            message,
        },
    });
});

app.listen(8080, () => {
    console.log("Server is running on port 8080");
});