import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function VehicleDashboard() {
    const [vehiclename, setvehicleid] = useState("None")
const [loading, setloading] = useState(false)
    const [bookingData, setBookingData] = useState([]);
  
  async function assignVehicleId() {
    const token = await  localStorage.getItem("Vehicle_TOKEN");
        if (token!=null) {
            
            var tokendecoded  = jwtDecode(token)
            console.log(tokendecoded['vehicleid'])
            setvehicleid(tokendecoded['vehiclename'])
        }
        else{
            alert("Relogin please ! <a href= '/vehiclelogin' >reloginlink </a>'")
        }
  }
  async function updateBooking(bookingid, status, pickup,destination,
            fare, 
            vehiclename,
            driverid,
            emailid,
            vehicleid
          ) {
    if (loading) return;
    setloading(true);
    try {
      const res = await fetch("/api/functions/updatebookingstatus", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
body : JSON.stringify({
            pickup,destination,
            fare,
            bookingid,
            vehiclename,
            driverid,
            status,
            emailid,
            vehicleid         })});
      const json = await res.json();
      console.log("Response of the api : ", json)
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to update booking status");
      }
      toast.success("Booking status updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update booking status");
    } finally {
      setloading(false);
      getVehicleBookingInfo()
    }
  }
async function getVehicleBookingInfo() {
      try {
        const token = await  localStorage.getItem("Vehicle_TOKEN");
        if (token != null) {
            console.log("Fetching api")
            const apiResponse = await fetch("/api/functions/get-vehicle-booking-data", {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token,
                    
                },
                method: "GET",
                
            });
            console.log("called api")
            const actualResponse = await apiResponse.json();
            console.log(actualResponse)
            console.log(actualResponse['actualdata'])
            if (!apiResponse.ok) {
                throw new Error(actualResponse.msg || "Failed to load vehicle bookings");
            }
            
            setBookingData(actualResponse.actualdata);
        }
        else{
            console.log("token is null")
        }
      } catch (error) {
       
      }
    }
  useEffect(() => {    
assignVehicleId()
 getVehicleBookingInfo();
  }, []);

  function logout() {
    localStorage.removeItem("Vehicle_TOKEN")
  }

  return (
    <div className="glass-page flex min-h-screen flex-col bg-gradient-to-br from-black via-[#111] to-[#1A1A1A] text-white">
      {loading && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div
            role="status"
            aria-live="polite"
            className="glass-panel flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl px-6 py-8 text-center"
          >
            <Loader2 aria-hidden="true" className="h-10 w-10 animate-spin text-red-500" />
            <p className="text-base font-semibold text-white">Updating booking status.</p>
          </div>
        </div>,
        document.body
      )}
      <header className="glass-header border-b border-red-900/30 bg-[#111]">
        <div className="flex w-full items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="min-w-0 flex-1 text-left">
            <p className="break-words text-sm text-gray-400">Vehicle ID</p>
            <p className="break-words text-lg font-bold sm:text-xl">{vehiclename}</p>
          </div>
          <Button asChild variant="primary" size="sm" className="ml-auto shrink-0" onClick={logout}>
            <Link to="/vehiclelogin">Logout</Link>
          </Button>
        </div>
      </header>
        {(bookingData.length !=0) ?  
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="break-words mb-6 text-2xl font-bold sm:text-3xl text-center">
          Upcoming Bookings
        </h1>

        <ul className="space-y-4">
          {bookingData.map((Item) => (
            
            <li
              key= {Item.id}
              className="glass-panel glass-responsive-row glass-booking-row flex w-full items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
            >
                
              
              <div className="min-w-0 break-words"><h2 className="break-words text-lg font-semibold">
    {Item.pickup_location} - {Item.drop_location} 
  </h2>
                <p className="break-words mt-1 text-sm text-gray-400">
                   {Item['name']} | {Item['drivername'] || "Driver not assigned"} 
                </p>
              </div>
              { 
              (Item.status.toLowerCase() != "pending")?
               
              
              (Item.status.toLowerCase() != "started" && Item.status.toLowerCase()!= "finished") ?
              <Button
                type="button"
                disabled={loading}
                onClick={async () => {
                  await updateBooking(Item.booking_code, "started", Item.pickup_location,Item.drop_location,
            Item.fare,
            Item.vehiclename,
            Item.driverid,
            Item.email,
          Item.vehicle_id)}
                }className="shrink-0 bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500"
                aria-label={`Start booking ${Item['id']}`}
              >
                Start
              </Button>
    :       <Button
                type="button"
                disabled={loading}
                  onClick={async () => {
                    alert(`Fare to collect : ${Item.fare} `)
                  await updateBooking(Item.booking_code, "finished", Item.pickup_location,Item.drop_location,
            Item.fare,
            Item.vehiclename,
            Item.driverid,
            Item.email,
          Item.vehicle_id)}
                }
                className="shrink-0 bg-red-600 text-white hover:bg-green-700 focus-visible:ring-green-500"
                aria-label={`Start booking ${Item['id']}`}
              >
                Stop 
              </Button>
     :
            <Button
                type="button"
                onClick={ ()=>{
                  alert("You cannot start this ride as it is not confirmed from Admin")
                }}
                className="shrink-0 bg-yellow-600 text-white focus-visible:ring-green-500"
                aria-label={`Start booking ${Item['id']}`}
              >
                Ride is still Pending 
              </Button>
          }
            </li>
          ))}
        </ul>
      </main>
:   <main className="flex flex-1 items-center justify-center px-4 py-8 text-center">
      <h2 className="text-xl font-semibold text-gray-300 sm:text-2xl">
        No current upcoming bookings found
      </h2>
    </main>
        }
    </div>
  );
}
