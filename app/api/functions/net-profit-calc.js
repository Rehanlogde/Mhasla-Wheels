import { randomInt } from "crypto"
import { pool } from "../db.js"
export default async function profitCalculation(req,res) {
    try {
        const {leadfrom, bookingid, cngcost, driverfee, totalfare, self} = req.body
        
        var bookingGet = 'SELECT * FROM bookings where id = $1'
        var resultdb  = await pool.query(bookingGet, [bookingid])
        var iscreditused = false
        var discountpercent = 0
        var founderprofit = 0
        var opmprofit = 0
        
        var maintenancecost = totalfare * 0.4
            var marketingcost = totalfare* 0.1
            
            var netprofit = 0
            if (self) {
                netprofit = totalfare - maintenancecost - marketingcost -cngcost
            }
            else{
                netprofit = totalfare - maintenancecost - marketingcost - driverfee - cngcost
            }

        if (resultdb.rowCount> 0) {
            
            if (netprofit>0) {

                founderprofit = netprofit * 0.6
                opmprofit = netprofit * 0.4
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
            }
            else{
                netprofit = maintenancecost +marketingcost
                maintenancecost = 0
                marketingcost = 0
                if (netprofit >0 ) {
                founderprofit = netprofit * 0.6
                opmprofit = netprofit * 0.4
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
                }
            }
           // profitId  = profitId + cngcost + netprofit
            
            
            var query = "INSERT INTO profitofbooking( bookingid, driverfee, cng_petrol_cost, marketing_cost, maintenance_cost, net_profit, founder_profit, opm_profit,total_fare, driver_self) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,$10)"
            
            var result = await pool.query(query, [ bookingid,driverfee, cngcost,   marketingcost, maintenancecost, netprofit, founderprofit, opmprofit, totalfare, self])
            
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
            
        }
    } catch (error) {
        console.error("netprofitcalculation failed:", error)
        return res.status(500).json({ ok: false, message: "Could not calculate profit." })
    }
}
