import { pool } from "../db.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export default async function vehiclelogin(req,res) {
    try {
        console.log("body of vehiclelogin : ", req.body)
      var  {vehicleid, password} = req.body
        console.log("This is vehicleid : ", vehicleid)

        var queryresult = await pool.query("SELECT  vehiclename,passwordfield from mw_vehicles where vehicleid = $1", [vehicleid])
        if (queryresult.rowCount > 0) {
            console.log("Vehicle found !")
            var token  = jwt.sign(
  {vehicleid: vehicleid, vehiclename :  queryresult.rows[0]['vehiclename']},
  process.env.JWT_SECRET,   
)
            if (await bcrypt.compare(password, queryresult.rows[0]['passwordfield'])) {
                console.log("Password matched")
                    
                return res.status(200).json({
                    ok : true,
                    message : 'vehicle is authorized !',
                    token : token
                })
            }
            else{ 
                return res.status(401).json({
                    ok : false,
                    message : "Incorrect password !"
                })
            }
            
        }
        else{
            console.log("Vehicle not found !")
            return res.status(404).json({
                'ok' : true,
                'message' : 'Invalid Vehicle id'
            })
        }
        
    } catch (e) {
        
    }
}