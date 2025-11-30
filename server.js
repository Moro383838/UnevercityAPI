const express = require("express");
const { connectDB } = require("./configs/db");
require("dotenv").config();
connectDB();
const app = require("./app");
const port = process.env.PORT || 5001;
app.listen(port, () => {
  console.log(
    `✅ Server running in ${
      process.env.NODE_ENV || "development"
    } mode on port ${port}`
  );
});
