import { pool } from "../db.js"
import { jwtDecode } from "jwt-decode";

export default async function getvehicleBookingData(req,res) {
    try{
        console.log("Beginnign excution")
        var token = req.headers.authorization

        var tokendecode = jwtDecode(token)
        console.log("Vehicle id : ", tokendecode['vehicleid']) 

        var query = "SELECT id, booking_code, driverid, drivername,driverid, fare, email, vehiclename, vehicle_id, name,phone, pickup_location, drop_location, status from bookings where vehicle_id = $1 AND status != $2 AND status != $3 AND (depart_date + depart_time::time) >= CURRENT_TIMESTAMP"
        

        var queryResult = await pool.query(query, [tokendecode['vehicleid'], 'rejected', 'finished'])
        console.log("rowcount : ", queryResult.rowCount)
        if (queryResult.rowCount >  0) {
            console.log("Success")

            var dataToPassed = await sortArray(queryResult.rows)
            return res.status(200).json({
                ok : true,
                actualdata : dataToPassed
            })
        }
        else{
            return res.status(404).json({
                ok : true,
                msg : "Vehicle bookings not found !"
            })
        }
    }
    catch(e){
        return res.status(500).json({
            ok : false,
            message : "Internal Server Error"
        })
    }
    
}

async function sortArray(listofbooking) {
    
    for (const element in listofbooking) {
        var elementdatetime = new Date(
  `${element.depart_date}T${element.depart_time}+05:30`
);
        for (const subelement in listofbooking) {
            if(element == subelement){
                continue;
            }
  var subelementdatetime = new Date(
  `${element.depart_date}T${element.depart_time}+05:30`
);          
            if (elementdatetime > subelementdatetime ) {
                var temp = element
                 element = subelement
                    subelement = temp
            }
            
        }
        
        
    }

    return listofbooking
}