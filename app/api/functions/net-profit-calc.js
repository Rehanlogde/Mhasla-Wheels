import { randomInt } from "crypto"
import { pool } from "../db.js"
export default async function profitCalculation(req,res) {
    try {
        const {leadfrom, bookingid, cngcost, driverfee, totalfare, self} = req.body
    
        var maintenancecost = totalfare * 0.4
        var marketingcost = totalfare* 0.1
        
        var netprofit = totalfare - maintenancecost - marketingcost - driverfee
        var founderprofit = netprofit * 0.6
        var opmprofit = netprofit * 0.4
        if (self) {
            if (leadfrom == "OPM") {
                founderprofit = founderprofit + (driverfee * 0.3)
                opmprofit = opmprofit + (driverfee * 0.7)
            }
            else{

                founderprofit = founderprofit + (driverfee *  0.5)
                opmprofit = opmprofit + (driverfee *0.5)
            }
        }
        
        console.log("calculation completed !")
        console.log(founderprofit)
        console.log(opmprofit)

        var profitId = randomInt(100000)
        profitId  = profitId + cngcost + netprofit
        

        var query = "INSERT INTO profitofbooking VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)"

        var result = await pool.query(query, [profitId, bookingid,driverfee, cngcost,   marketingcost, maintenancecost, netprofit, founderprofit, opmprofit])

        console.log(result.rowCount)
        
        if (result.rowCount > 0) {
            
            result  = await pool.query("UPDATE bookings SET is_net_profit_calculated = $1 where id = $2" , [true, bookingid])
            if (result.rowCount > 0) {
                
                return res.status(200).json({
                    "ok" : true,
                    "message"  : "Backend showed the calculated results"
                })
            }
            else{
                throw new Error("Database update fail");
                
            }
    }    

            else{
                throw new Error("Database update fail");
                
            }
        
    } catch (error) {
        console.error("netprofitcalculation failed:", error)
        return res.status(500).json({ ok: false, message: "Could not calculate profit." })
    }
}
