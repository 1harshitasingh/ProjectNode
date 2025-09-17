require("dotenv").config();
const express = require("express");
const path = require("path");
const hbs = require("hbs");
const bcrypt = require("bcrypt");
const { ObjectId } = require("mongodb");
const {
  connectToDb,
  connectionToDBs,
  getConnection,
} = require("../databases/db");

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "../public")));

// Set view engine
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "../templates"));

// ------------------- ROUTES ------------------- //

// Home Page
app.get("/", (req, res) => {
  res.render("index", { message: "Welcome to the Home Page" });
});

// =================== REGISTER ===================
app.get("/register", (req, res) => {
  res.render("register");
});

connectionToDBs();

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const db = getConnection();
    const users = db.collection("users");

    const userExists = await users.findOne({ email });
    if (userExists) {
      return res.render("register", { error: "User already exists!" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await users.insertOne({ name, email, password: hashedPassword });

    res.redirect("/login");
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).send("Server error during registration.");
  }
});

// =================== LOGIN ===================
app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const db = await connectToDb();
    const user = await db.collection("users").findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.render("login", { error: "Invalid email or password." });
    }

    res.redirect("/dashboard");
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).send("Server error during login.");
  }
});

// =================== ADD MEDICINE ===================
app.get("/add-medicine", (req, res) => {
  res.render("add-medicine");
});

app.post("/add-medicine", async (req, res) => {
  const { name, description, price } = req.body;
  try {
    const db = await connectToDb();
    const medicines = db.collection("medicines");

    await medicines.insertOne({
      name,
      description,
      price: parseFloat(price),
    });

    res.redirect("/dashboard");
  } catch (err) {
    console.error("Error adding medicine:", err);
    res.status(500).send("Error saving medicine.");
  }
});

// =================== DELETE MEDICINE ===================
app.post("/delete-medicine/:id", async (req, res) => {
  try {
    const db = await connectToDb();
    const result = await db
      .collection("medicines")
      .deleteOne({ _id: new ObjectId(req.params.id) });

    if (result.deletedCount === 0) {
      return res.status(404).send("Medicine not found.");
    }

    res.redirect("/dashboard");
  } catch (err) {
    console.error("Error deleting medicine:", err);
    res.status(500).send("Error deleting medicine.");
  }
});

// =================== DASHBOARD ===================
app.get("/dashboard", async (req, res) => {
  try {
    const db = await connectToDb();
    const medicines = await db.collection("medicines").find().toArray();
    res.render("dashboard", { medicines });
  } catch (err) {
    console.error("Error loading dashboard:", err);
    res.status(500).send("Error loading dashboard.");
  }
});

// =================== CONTACT PAGE ===================
app.get("/contact", (req, res) => {
  res.render("contact");
});


app.post("/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;
  try {
    const db = await connectToDb();
    const contactMessages = db.collection("contacts");

    await contactMessages.insertOne({
      name,
      email,
      subject,
      message,
      createdAt: new Date(),
    });

    res.render("contact", { success: "Thank you! Your message has been sent." });
  } catch (err) {
    console.error("Error saving contact form:", err);
    res.status(500).send("Server error while submitting contact form.");
  }
});

// =================== SERVER START ===================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
