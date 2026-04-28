const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const dq = require("../Queries/residentQueries");
const db = require("../db");

router.use(requireAuth, requireRole("resident"));
//dashboard
router.get("/dashboard", async (req, res) => {
  const FlatDetails = await dq.getFlatDetails(req.user.userId);
  const amount_pending = FlatDetails.reduce((total, record) => {
    return record.status === "pending"
      ? total + Number(record.amount_due)
      : total;
  }, 0);

  res.json({ FlatDetails, amount_pending });
});

//subsciption
router.get("/subscriptions", async (req, res) => {
  try {
    const subscriptions = await dq.getResidentSubscriptions(req.user.userId);
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

//profile
router.get("/profile", async (req, res) => {
  const profile = await dq.getResidentProfile(req.user.userId);
  res.json(profile);
});

//payment
// GET /api/resident/pending
router.get("/payment", async (req, res) => {
  try {
    console.log("userId:", req.user.userId); // ← check this
    const records = await dq.getPendingRecords(req.user.userId);
    console.log("records:", records); // ← check this
    res.json(records);
  } catch (error) {
    console.log("ERROR:", error.message); // ← check this
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST /api/resident/pay
router.post("/payment", async (req, res) => {
  try {
    const {
      monthly_record_id,
      payment_mode,
      razorpay_payment_id,
      razorpay_order_id,
    } = req.body;

    const recordResult = await db.query(
      `SELECT amount_due FROM monthly_records WHERE monthly_record_id = $1`,
      [monthly_record_id],
    );

    const amount_due = recordResult.rows[0].amount_due;

    // mark bill as paid
    await db.query(
      `
      UPDATE monthly_records
      SET status = 'paid'
      WHERE monthly_record_id = $1
    `,
      [monthly_record_id],
    );

    // insert payment
    const result = await db.query(
      `
      INSERT INTO payments (
        monthly_record_id,
        amount_paid,
        payment_mode,
        razorpay_payment_id,
        razorpay_order_id,
        recorded_by
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
      [
        monthly_record_id,
        amount_due,
        payment_mode,
        razorpay_payment_id,
        razorpay_order_id,
        req.user.userId,
      ],
    );

    res.status(201).json({
      message: "Payment successful",
      payment: result.rows[0],
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//notifications
// GET notifications for resident
router.get("/notifications", async (req, res) => {
  try {
    const notifications = await dq.getAllNotifications();
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    const order = await razorpay.orders.create({
      amount: amount * 100, // convert ₹ → paise
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    res.json(order);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error creating order" });
  }
});

module.exports = router;
