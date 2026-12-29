import jwt from "jsonwebtoken"
import { pool } from "../db.js"

export default async function getDiscountsCustomer(req,res) {
    try {
        
        var token = req.get("Authorization")
        let decodedtoken;
        try {
            decodedtoken = jwt.verify(token, process.env.JWT_SECRET || "default_jwt_secret_change_me");
            if (!decodedtoken?.id) throw new Error("Missing customer ID");
        } catch {
            return res.status(401).json({ ok: false, message: "Invalid customer session" });
        }

        const query = `
            SELECT cd.*, d.percent_of_discount, d.expiry_date, d.expiry_time
            FROM customer_discounts AS cd
            JOIN discounts AS d ON d.discount_id = cd.discount_id
            WHERE cd.customer_id = $1 AND d.is_active = TRUE
        `;
        var result = await pool.query(query, [decodedtoken['id']])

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