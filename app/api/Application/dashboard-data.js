
import getuserdetails from "./services/userdataget.service.js"

export default async function dashboardDataGet(req,res) {
    try{
        var  userid  = req.get('Authorization')
        console.log("Got userid : ", userid)
        const userdata = await getuserdetails(userid)   
            console.log(`This is the mw_credits : ${userdata.mwcredits}`)
        return res.status(200).json({
            "useremail" : userdata.useremail,
            "username" : userdata.name,
            "mwcredits" : userdata.mwcredits,
            "upcomingtrips" : userdata.upcomingtrips,
            "completedtrips" : userdata.completedtrips,
            "message" : "Data found !"
        })
    }
    catch(e)
    {
        return res.json({
            
            "error" : 'something bad happened'
        })
    }
}
