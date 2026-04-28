const db = require("../db");
//dashboard
const getFlatDetails = async (userId) => {
  const result = await db.query(
    `SELECT 
      f.flat_number,
      ft.flat_type,
      ft.monthly_rate,
      mr.billing_month,
      mr.amount_due,
      mr.status
     FROM flats f
     JOIN flat_types ft ON f.flat_type_id = ft.flat_type_id
     JOIN monthly_records mr ON f.flat_id = mr.flat_id
     WHERE f.owner_id = $1
     ORDER BY mr.billing_month DESC
     `,  
    [userId]
  );
  return result.rows;
};
//subsciption page

const getResidentSubscriptions = async (userId) => {
  const result = await db.query(`
    SELECT 
      mr.monthly_record_id,
      mr.billing_month,
      mr.amount_due,
      mr.status,
      f.flat_number,
      p.payment_id,
      p.amount_paid,
      p.payment_mode,
      p.transaction_ref,
      p.paid_at
    FROM monthly_records mr
    JOIN flats f ON mr.flat_id = f.flat_id
    LEFT JOIN payments p ON p.monthly_record_id = mr.monthly_record_id
    WHERE f.owner_id = $1
    AND f.deleted_at IS NULL
    ORDER BY mr.billing_month DESC
  `, [userId]);
  return result.rows;
};


//profile
const getResidentProfile = async(userId)=>{


const result = await db.query(`Select * from users where id = $1`,[userId]);

return result.rows[0]
}
//payment
const getPendingRecords = async (userId) => {
  const result = await db.query(`
    SELECT 
      mr.monthly_record_id,
      mr.billing_month,
      mr.amount_due,
      f.flat_number
    FROM monthly_records mr
    JOIN flats f ON mr.flat_id = f.flat_id
    WHERE f.owner_id = $1
    AND mr.status = 'pending'
    AND f.deleted_at IS NULL
    ORDER BY mr.billing_month ASC
  `, [userId]);
  return result.rows;
};

// Pay a bill
const payBill = async (monthly_record_id, amount_paid, payment_mode, userId) => {
 
  await db.query(`
    UPDATE monthly_records
    SET status = 'paid'
    WHERE monthly_record_id = $1
  `, [monthly_record_id]);

 
  const result = await db.query(`
    INSERT INTO payments (monthly_record_id, amount_paid, payment_mode, recorded_by)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `, [monthly_record_id, amount_paid, payment_mode, userId]);

  return result.rows[0];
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
module.exports ={
    getResidentProfile,getFlatDetails,
    getResidentSubscriptions,
    getPendingRecords,
    payBill,
    sendNotification,
    getAllNotifications
}