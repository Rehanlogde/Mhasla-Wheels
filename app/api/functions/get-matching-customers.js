import { error } from "console"
import { pool } from "../db.js"

export default async function getMatchingCustomers(req,res) {
    const authorization = req.get("Authorization");
    const token = authorization?.trim().replace(/^Bearer(?:\s+|$)/i, "").trim();
    if (!token) {
        return res.status(401).json({ ok: false, message: "Not authorized" });
    }
    

    try {
        var name = req.query.customername
        console.log("This is the customername : ")
        console.log(name)
        var query = "SELECT id, name, phone, email FROM customers where name LIKE $1"
        
        var results = await pool.query(query, [`${name}%`])

        if (results.rowCount > 0) {
        
            return res.status(200).json({
                ok : true,
                data : results.rows,
                message : (results.rowCount > 0) ? "Customers found" : "Customer found"
            })
        }
        else{
            return res.status(404).json({
                ok : false,
                message : "No matching customers found"
            })
        }
    } catch (e) {
        console.log(e)
        res.status(500).json({
            ok : false,
            message : "Internal Server Error"
        })
    }
}