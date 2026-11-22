import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

export default function VehicleDashboard() {
    const [vehiclename, setvehicleid] = useState("None")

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
    <div className="min-h-screen bg-gradient-to-br from-black via-[#111] to-[#1A1A1A] text-white">
      <header className="border-b border-red-900/30 bg-[#111]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="min-w-0">
            <p className="text-sm text-gray-400">Vehicle ID</p>
            <p className="break-words text-lg font-bold sm:text-xl">{vehiclename}</p>
          </div>
          <Button asChild variant="primary" size="sm" className="shrink-0" onClick={logout}>
            <Link to="/vehiclelogin">Logout</Link>
          </Button>
        </div>
      </header>
        {(bookingData.length !=0) ?  
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="mb-6 text-2xl font-bold sm:text-3xl">
          Upcoming Bookings
        </h1>

        <ul className="space-y-4">
          {bookingData.map((Item) => (
            <li
              key= {Item.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
            >
                
              
              <div className="min-w-0 break-words"><h2 className="text-lg font-semibold">
    {Item.pickup_location} - {Item.drop_location} ({Item.id})
  </h2>
                <p className="mt-1 text-sm text-gray-400">
                   {Item['name']} | {Item['drivername'] || "Driver not assigned"} 
                </p>
              </div>
              {
              (Item.status.toLowerCase() != "started") ?
              <Button
                type="button"
                className="shrink-0 bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500"
                aria-label={`Start booking ${Item['id']}`}
              >
                Start
              </Button>
    :       <Button
                type="button"
                className="shrink-0 bg-red-600 text-white hover:bg-green-700 focus-visible:ring-green-500"
                aria-label={`Start booking ${Item['id']}`}
              >
                Stop 
              </Button>
    }
            </li>
          ))}
        </ul>
      </main>
:   null
        }
    </div>
  );
}
