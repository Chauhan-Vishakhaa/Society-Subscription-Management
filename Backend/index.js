const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const residentRoutes = require("./routes/resident");

const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));

app.use(cors());
app.use(express.json());
// 
app.use("/api/auth", authRoutes);         
app.use("/api/admin", adminRoutes);       
 app.use("/api/resident", residentRoutes); 

app.get("/", (req, res) => {
  res.json({ message: "Society API running" });
});

const PORT =  5000;
app.listen(PORT, () => {
  console.log(`Server running on port 5000`);
});