const db = require("../db");
const bcrypt = require('bcrypt');
require("dotenv").config();

//dashboard queries
const getTotalFlats = async () => {
  const result = await db.query(
    `SELECT COUNT(*) FROM flats WHERE deleted_at IS NULL`,
  );
  return result.rows[0].count;
};

const getTotalCollected = async () => {
  const result = await db.query(
    `SELECT COALESCE(SUM(amount_paid), 0) AS total FROM payments`,
  );
  return result.rows[0].total;
};

const getTotalPending = async () => {
  const result = await db.query(
    `SELECT COALESCE(SUM(amount_due), 0) AS total 
     FROM monthly_records 
     WHERE status = 'pending'`,
  );
  return result.rows[0].total;
};

const getCollectionTrend = async () => {
  const result = await db.query(`
    SELECT 
      TO_CHAR(p.paid_at, 'Mon YYYY') AS month,
      SUM(p.amount_paid) AS total
    FROM payments p
    GROUP BY TO_CHAR(p.paid_at, 'Mon YYYY'), DATE_TRUNC('month', p.paid_at)
    ORDER BY DATE_TRUNC('month', p.paid_at)
  `);
  return result.rows;
};

const getRecentActivity = async () => {
  const result = await db.query(`
    SELECT 
      f.flat_number,
      p.amount_paid,
      p.payment_mode,
      p.paid_at
    FROM payments p
    JOIN monthly_records mr ON p.monthly_record_id = mr.monthly_record_id
    JOIN flats f ON mr.flat_id = f.flat_id
    ORDER BY p.paid_at DESC
    LIMIT 5
  `);
  return result.rows;
};

//profile queries
const getUserDetails = async (user_id) => {
  const result = await db.query(`SELECT * FROM users WHERE id = $1`, [user_id]);
  return result.rows[0];
};

const getFlatTypeDetails = async()=>{
  const result = await db.query(`Select * from flat_types order by flat_type_id`)
  return result.rows;    // return array object like [ {monthly_rate:100,...} , ]
}

const updateFlatPrices = async (flat_type_id, updated_price) => {
  const result = await db.query(
    `UPDATE flat_types SET monthly_rate = $1 WHERE flat_type_id = $2 RETURNING *`,
    [updated_price, flat_type_id]
  );
  return result;
};

//flats
const getAllFlats = async () => {
  const result = await db.query(`
    SELECT 
      f.flat_id,
      f.flat_number,
      f.owner_name,
      f.owner_email,
      f.owner_phone,
      f.is_active,
      ft.flat_type,
      ft.monthly_rate
    FROM flats f
    JOIN flat_types ft ON f.flat_type_id = ft.flat_type_id
    WHERE f.deleted_at IS NULL
    ORDER BY f.flat_id
  `);
  return result.rows;
};

const updateFlat = async (flat_id, owner_name, owner_email, owner_phone) => {
  //update flats table
  const result = await db.query(
    `UPDATE flats
     SET owner_name = $1, owner_email = $2, owner_phone = $3
     WHERE flat_id = $4
     RETURNING *`,
    [owner_name, owner_email, owner_phone, flat_id]
  );

  // update users table using owner_id from flat
  await db.query(
    `UPDATE users
     SET name = $1, email = $2, phone = $3
     WHERE id = (SELECT owner_id FROM flats WHERE flat_id = $4)`,
    [owner_name, owner_email, owner_phone, flat_id]
  );

  return result.rows[0];
};

// DELETE flat (soft delete)
const deleteFlat = async (flat_id) => {
  const result = await db.query(
    `UPDATE flats
     SET deleted_at = NOW()
     WHERE flat_id = $1
     RETURNING *`,
    [flat_id]
  );
  return result.rows[0];
};
//add flat
const createUser = async (name, email, phone) => {

  const password_hash = await bcrypt.hash(process.env.DEFAULT_PASSWORD, 10);

  const result = await db.query(
    `INSERT INTO users (name, email, phone, role, password_hash)
     VALUES ($1, $2, $3, 'resident', $4)
     RETURNING id`,
    [name, email, phone, password_hash]
  );
  return result.rows[0]; 
};

const findUserByEmail = async (email) => {
  const result = await db.query(
    `SELECT id FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0]; 
};

// create new flat
const createFlat = async (flatNumber, flatTypeId, ownerId, ownerName, ownerEmail, ownerPhone) => {
  const result = await db.query(
    `INSERT INTO flats (flat_number, flat_type_id, owner_id, owner_name, owner_email, owner_phone)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [flatNumber, flatTypeId, ownerId, ownerName, ownerEmail, ownerPhone]
  );
  return result.rows[0];
};
//records
const getFlatRecords = async (billing_month) => {
  const result = await db.query(`
    SELECT 
      mr.monthly_record_id,
      mr.billing_month,
      f.flat_number,
      f.owner_name,
      mr.amount_due,
      mr.status
    FROM flats f
    JOIN monthly_records mr ON f.flat_id = mr.flat_id
    WHERE mr.billing_month = $1
    AND f.deleted_at IS NULL
    ORDER BY f.flat_number
  `, [billing_month]);
  return result.rows;
};

//payment

const getMonthlyRecord = async (flat_id, billing_month) => {
  const result = await db.query(`
    SELECT * FROM monthly_records
    WHERE flat_id = $1
    AND billing_month = $2
  `, [flat_id, billing_month]);
  return result.rows[0]; // returns record or undefined if not found
};

// update monthly record status to paid
const markRecordAsPaid = async (monthly_record_id) => {
  const result = await db.query(`
    UPDATE monthly_records
    SET status = 'paid'
    WHERE monthly_record_id = $1
    RETURNING *
  `, [monthly_record_id]);
  return result.rows[0];
};

// insert into payments table
const insertPayment = async (monthly_record_id, amount_paid, payment_mode, transaction_ref, recorded_by) => {
  const result = await db.query(`
    INSERT INTO payments 
    (monthly_record_id, amount_paid, payment_mode, transaction_ref, recorded_by)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `, [monthly_record_id, amount_paid, payment_mode, transaction_ref, recorded_by]);
  return result.rows[0];
};

//reports


const getMonthlySummary = async (billing_month) => {
  const result = await db.query(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'paid') AS paid_count,
      COUNT(*) FILTER (WHERE status = 'pending') AS pending_count,
      COALESCE(SUM(amount_due) FILTER (WHERE status = 'paid'), 0) AS total_collected,
      COALESCE(SUM(amount_due) FILTER (WHERE status = 'pending'), 0) AS total_pending
    FROM monthly_records
    WHERE billing_month = $1
  `, [billing_month]);
  return result.rows[0];
};


const getPaymentBreakdown = async (billing_month) => {
  const result = await db.query(`
    SELECT
      p.payment_mode,
      COUNT(*) AS count,
      SUM(p.amount_paid) AS total
    FROM payments p
    JOIN monthly_records mr ON p.monthly_record_id = mr.monthly_record_id
    WHERE mr.billing_month = $1
    GROUP BY p.payment_mode
    ORDER BY p.payment_mode
  `, [billing_month]);
  return result.rows;
};


const getMonthlyPayments = async (billing_month) => {
  const result = await db.query(`
    SELECT
      f.flat_number,
      f.owner_name,
      p.amount_paid,
      p.payment_mode,
      p.transaction_ref,
      p.paid_at
    FROM payments p
    JOIN monthly_records mr ON p.monthly_record_id = mr.monthly_record_id
    JOIN flats f ON mr.flat_id = f.flat_id
    WHERE mr.billing_month = $1
    ORDER BY p.paid_at DESC
  `, [billing_month]);
  return result.rows;
};
//notifications
const sendNotification = async (sent_by, title, body) => {
  const result = await db.query(
    `INSERT INTO notifications (sent_by, title, body)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [sent_by, title, body]
  );
  return result.rows[0];
};

// get all notifications
const getAllNotifications = async () => {
  const result = await db.query(
    `SELECT n.id, n.title, n.body, n.sent_at, u.name AS sent_by
     FROM notifications n
     JOIN users u ON n.sent_by = u.id
     ORDER BY n.sent_at DESC`
  );
  return result.rows;
};

module.exports = {
  getTotalFlats,
  getTotalCollected,
  getTotalPending,
  getCollectionTrend,
  getRecentActivity,
  getUserDetails,
  getFlatTypeDetails,
  updateFlatPrices,
  getAllFlats,
  updateFlat,
  deleteFlat,
  getMonthlyRecord,
  markRecordAsPaid,
  insertPayment,
  getFlatRecords,
 findUserByEmail,
 createFlat,
 createUser,
 getMonthlySummary, getPaymentBreakdown, getMonthlyPayments,
 getAllNotifications,
 sendNotification
};
