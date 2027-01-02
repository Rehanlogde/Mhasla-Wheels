import { driverFetch } from "@/lib/adminFetch";
import { useState } from 'react';
import {toast} from 'sonner';
export default function Driverbookings() {

    const [bookingdata, changepdata] = useState([])
    
    const gettingbookingsdetails = async ()=>{
        const res = await driverFetch("/api/functions/driver-bookings", {
            headers : {
                'Content-Type' :'application/json'
            
            },
            method : "POST",
            credentials : 'include'
        })


        const finalresponse = await res.json()

        if(finalresponse.ok)
        {
            alert("showing the bookings...")
            console.log("Got the bookings data : ", finalresponse['bookingsdata'])

        }
        else{
            toast.error("Error occurred while fethcing your bookings")
        }
    }
return(
    <div className="glass-content glass-panel p-5 sm:p-8">
        
        <h1>Bookings....</h1>

    </div>
)
}