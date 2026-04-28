const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const dq = require("../Queries/adminQueries");
const db = require("../db");

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

router.get("/dashboard", async (req, res) => {
  const [
    totalFlats,
    totalCollected,
    totalPending,
    collectionTrend,
    recentActivity,
  ] = await Promise.all([
    dq.getTotalFlats(),
    dq.getTotalCollected(),
    dq.getTotalPending(),
    dq.getCollectionTrend(),
    dq.getRecentActivity(),
  ]);

  res.json({
    totalFlats,
    totalCollected,
    totalPending,
    collectionTrend,
    recentActivity,
  });
});

//profile

router.get("/profile", async (req, res) => {
  const userDetails = await dq.getUserDetails(req.user.userId);

  res.json({ userDetails });
});

router.put("/profile", async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const result = await db.query(
      `UPDATE users
       SET name = $1, phone = $2
       WHERE id = $3
       RETURNING id, name, email, phone, role`,
      [name, phone, req.user.userId],
    );

    res.json({
      message: "Profile updated successfully",
      profile: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

//plans
router.get("/plans", async (req, res) => {
  const Flat_Details = await dq.getFlatTypeDetails();
  res.json({
    Flat_Details,
  });
});
router.put("/plans/update", async (req, res) => {
  const { flat_type_id, updated_price } = req.body;
  const updated_flat_price = await dq.updateFlatPrices(
    flat_type_id,
    updated_price,
  );
  res.json({
    newprice: updated_flat_price.monthly_rate,
  });
});

//flats
router.get("/flats", async (req, res) => {
  try {
    const flats = await dq.getAllFlats();
    res.json(flats);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.put("/flats/update", async (req, res) => {
  try {
    const { flat_id, owner_name, owner_email, owner_phone } = req.body;

    // validate
    if (!flat_id || !owner_name || !owner_email) {
      return res
        .status(400)
        .json({ message: "Please fill all required fields" });
    }

    const updatedFlat = await dq.updateFlat(
      flat_id,
      owner_name,
      owner_email,
      owner_phone,
    );
    res.json({ message: "Flat updated successfully", flat: updatedFlat });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/admin/flats/delete
router.delete("/flats/delete", async (req, res) => {
  try {
    const { flat_id } = req.body;

    if (!flat_id) {
      return res.status(400).json({ message: "flat_id is required" });
    }

    await dq.deleteFlat(flat_id);
    res.json({ message: "Flat deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
//add flat
// POST /api/admin/flats/add
router.post("/flats/add", async (req, res) => {
  try {
    const { flat_number, flat_type_id, owner_name, owner_email, owner_phone } =
      req.body;

    if (!flat_number || !flat_type_id || !owner_name || !owner_email) {
      return res
        .status(400)
        .json({ message: "Please fill all required fields" });
    }

    const existingUser = await dq.findUserByEmail(owner_email);
    let ownerId;

    if (existingUser) {
      ownerId = existingUser.id;
    } else {
      const newUser = await dq.createUser(owner_name, owner_email, owner_phone);
      ownerId = newUser.id;
    }

    const newFlat = await dq.createFlat(
      flat_number,
      flat_type_id,
      ownerId,
      owner_name,
      owner_email,
      owner_phone,
    );

    const rateResult = await db.query(
      `SELECT monthly_rate FROM flat_types WHERE flat_type_id = $1`,
      [flat_type_id],
    );
    const monthly_rate = rateResult.rows[0].monthly_rate;

    await db.query(
      `
      INSERT INTO monthly_records (flat_id, billing_month, amount_due, status)
      VALUES ($1, DATE_TRUNC('month', NOW()), $2, 'pending')
    `,
      [newFlat.flat_id, monthly_rate],
    );

    res.status(201).json({ message: "Flat added successfully", flat: newFlat });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

//Monthly Records

router.get("/records", async (req, res) => {
  try {
    const { month } = req.query;
    const record = await dq.getFlatRecords(month);
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

//payment
router.post("/payments", async (req, res) => {
  try {
    const { flat_id, billing_month, payment_mode, transaction_ref } = req.body;

    if (!flat_id || !billing_month || !payment_mode) {
      return res
        .status(400)
        .json({ message: "Please fill all required fields" });
    }

    const record = await dq.getMonthlyRecord(flat_id, billing_month);

    if (!record) {
      return res
        .status(404)
        .json({ message: "No record found for this flat and month" });
    }

    if (record.status === "paid") {
      return res
        .status(400)
        .json({ message: "Payment already recorded for this month" });
    }

    await dq.markRecordAsPaid(record.monthly_record_id);

    const payment = await dq.insertPayment(
      record.monthly_record_id,
      record.amount_due,
      payment_mode,
      transaction_ref || null,
      req.user.userId,
    );

    res.status(201).json({ message: "Payment recorded successfully", payment });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.get("/payments", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        p.payment_id,
        p.amount_paid,
        p.payment_mode,
        p.transaction_ref,
        p.paid_at,
        f.flat_number,
        f.owner_name,
        mr.billing_month
      FROM payments p
      JOIN monthly_records mr ON p.monthly_record_id = mr.monthly_record_id
      JOIN flats f ON mr.flat_id = f.flat_id
      ORDER BY p.paid_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

//report

router.get("/reports", async (req, res) => {
  try {
    const { month } = req.query;

    if (!month) {
      return res.status(400).json({ message: "Month is required" });
    }

    const [summary, breakdown, payments] = await Promise.all([
      dq.getMonthlySummary(month),
      dq.getPaymentBreakdown(month),
      dq.getMonthlyPayments(month),
    ]);

    res.json({ summary, breakdown, payments });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

//notificatons

router.get("/notifications", async (req, res) => {
  try {
    const notifications = await dq.getAllNotifications();
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/notifications", async (req, res) => {
  try {
    const { title, body } = req.body;
    if (!title || !body) {
      return res.status(400).json({ message: "Title and message required" });
    }
    const notification = await dq.sendNotification(
      req.user.userId,
      title,
      body,
    );
    res.status(201).json({ message: "Sent!", notification });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
