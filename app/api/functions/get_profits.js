import { pool } from "../db.js"

export default async function getProfits(req,res) {
    
    try {
    var query = "SELECT * from profitofbooking as p INNER JOIN bookings as b ON p.bookingid = b.id ORDER BY b.created_at DESC"
        var result = await pool.query(query)
        if (result.rowCount > 0) {
            return res.status(200).json({
                ok : true,
                profitsData : result.rows
            })
        }
        else{
            return res.status(404).json({
                ok : true,
                message : "Data Not Found !"
            })
        }
} catch (error) {
        return res.status(500).json({
            ok : false,
            message : "Internal server error"
        })
    }
}