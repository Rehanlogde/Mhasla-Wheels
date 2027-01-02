import { pool } from "../db.js"

export default async function getDiscountsCustomer(req,res) {
    try {
        
        const customerId = req.user?.id;
        if (!customerId) {
            return res.status(401).json({ ok: false, message: "Invalid customer session" });
        }

        const query = `
            SELECT cd.*, d.percent_of_discount, d.expiry_date, d.expiry_time
            FROM customer_discounts AS cd
            JOIN discounts AS d ON d.discount_id = cd.discount_id
            WHERE cd.customer_id = $1 AND d.is_active = TRUE AND is_claimed = FALSE
        `;
        var result = await pool.query(query, [customerId])

        if (result.rowCount >0) {
            return res.status(200).json({
                ok : true,
                message : "Got the discount details",
                discountData : result.rows
            })
        }
        else{
            return res.status(404).json({
                ok : false,
                message : "No discounts found !"
            })
        }
    } catch (error) {
        return res.status(500).json({
            ok : false,
            message : "Internal Server Error"
        })
    }
}