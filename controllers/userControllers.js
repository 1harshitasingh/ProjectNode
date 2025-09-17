// controllers/userController.js
const { getConnection } = require("../database/db");

// Show Register Form
const showRegisterForm = (req, res) => {
  res.render("register"); // views/register.hbs
};

// Handle Registration Logic
const registerUser = async (req, res) => {
  try {
    const db = await getConnection();

    const userData = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      password: req.body.password // NOTE: This should be hashed in real apps
    };

    await db.collection("users").insertOne(userData);

    res.send(`Thank you, ${userData.firstName}, for registering!`);
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).send("Server Error");
  }
};

module.exports = {
  showRegisterForm,
  registerUser
};
