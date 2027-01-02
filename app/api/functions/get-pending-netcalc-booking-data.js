import { pool } from "../db.js"

export default async function getVehicleBookingDataWithoutNetProfit(req,res) {

    try{
            var token = req.get("Authorization")
            if (token ==null) {
                return res.status(401).json({
                    ok : false, 
                    message :  "Not authorized"
                })
                } 
        
        var query = "SELECT * from bookings where is_net_profit_calculated = $1 AND status = $2"
        var result = await pool.query(query, [false, "finished"])
        console.log("Executing")
        if (result.rowCount > 0 ) {
            console.log("Got the bookings whose net profit isn't calculated")
            console.log(result)
            return res.status(200).json({
                ok  : true,
                bookingsdata : result.rows,
            })
        }
        else{
            console.log("failed ")
            return res.status(404).json({
                ok : true,
                message : "All bookings profit is calculated !"
            })
        }
    }
    catch(e)
    {   
        console.log("Exception")
        console.log(e)
        res.status(500).json({
            ok : false,
        message  : 'Exception occurred !'
        })

    }
}