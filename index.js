require("dotenv").config();
const express = require("express");
const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const PageNotFound = require("./helper/NotFound");
const bodyParser = require("body-parser");
const path = require("path");
// const mongoConnect = require("./helper/database").mongoConnect;
const User = require("./models/user");
const mongoose = require("mongoose");
const mongo_DB_URI = process.env.MONGO_DB_URI;

const { register, collectMetrics, productsTotal } = require('./middleware/prometheus');
const Product = require('./models/product'); 

const app = express();
const PORT = 3000;
// app.set("view engine", "pug");
app.set("view engine", "ejs");
app.set("views", "views");


app.use(collectMetrics);

// ✅ Add metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err);
  }
});

// const rootDir = require("./helper/path");
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: false }));

app.use((req, res, next) => {
  User.findOne()
    .then((user) => {
      if (user) {
        req.user = user;
      } else {
        // If no user found, create a default user
        const newUser = new User({
          name: "Guest",
          email: "guest@example.com",
          cart: {
            items: [],
          },
        });
        return newUser.save().then((savedUser) => {
          req.user = savedUser;
        });
      }
      next();
    })
    .catch((err) => {
      console.log(err);
      next();
    });
});

app.use("/admin", adminRoutes);

app.use(shopRoutes);

app.use(PageNotFound);

mongoose
  .connect(mongo_DB_URI)
  .then((result) => {
    app.listen(PORT, () => {
      console.log("Database connected");
        const updateProductMetrics = async () => {
        try {
          const productCount = await Product.countDocuments();
          productsTotal.set(productCount);
        } catch (err) {
          console.log('Error updating product metrics:', err);
        }
      };
      setInterval(updateProductMetrics, 30000);
      updateProductMetrics(); // Initial update



      User.findOne().then((user) => {
        if (!user) {
          const user = new User({
            name: "David",
            email: "david@gmail.com",
            cart: {
              items: [],
            },
          });
          user.save();
        } else {
          console.log("User Already Exist");
        }
      });
      console.log("App is running on the port http://localhost:3000");
    });
  })
  .catch((err) => {
    console.log(err);
  });

// mongoConnect(() => {
//   app.listen(PORT, () => {
//     console.log("App is running on the port http://localhost:3000");
//   });
// });
