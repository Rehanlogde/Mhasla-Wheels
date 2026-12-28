import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";

export default function VehicleLogin() {
  const [vehicleId, setVehicleId] = useState("");
  const [password, setPassword] = useState("");
  const [errortext, seterrormsg] = useState<string | null>(null)
async function checkToken() {
    var token = await localStorage.getItem("Vehicle_TOKEN")
    if (token!=null) {
        navigation.navigate("/vehicle-dashboard")
    }
}
useEffect(()=>{
    checkToken()
},[])
  async function hitlogin() {
    seterrormsg(null)
    var apiresponse = await fetch("/api/functions/vehiclelogin", {
        headers : {
            "Content-Type" : "application/json"
        },
        body : JSON.stringify({
            "vehicleid" : vehicleId,
            "password" : password 
        }),
        method :"post"
    })
    var body = await apiresponse.json()
    if (apiresponse.status !=200) {
        seterrormsg(body.message || "Unable to log in. Please try again.")
    }   
    else{
        var jwtToken = body['token']
        if (jwtToken!=null) {
            localStorage.setItem("Vehicle_TOKEN", jwtToken)
            
            navigation.navigate("/vehicle-dashboard")
        }
        else{
            seterrormsg("Token not found from server! ")
        }

            
    }
    console.log(body)
}

  return (
    <div className="glass-page min-h-screen bg-gradient-to-br from-black via-[#111] to-[#1A1A1A]">
      <Header />
      <main className="glass-page flex items-center justify-center min-h-screen px-4 pt-32 md:pt-36 pb-8">
      <form
        onSubmit={(event) => event.preventDefault()}
        className="glass-panel bg-card text-card-foreground shadow-card border border-border rounded-2xl p-5 sm:p-8 w-full max-w-sm"
      >
        <h1 className="break-words text-3xl font-bold mb-6 text-center text-white">
          Vehicle Login
        </h1>

        {errortext !== null && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-center text-sm text-red-300"
          >
            {errortext}
          </p>
        )}

        <div className="mb-4">
          <label
            htmlFor="vehicle-id"
            className="block text-sm font-medium mb-1 text-gray-300"
          >
            Vehicle ID
          </label>
          <input
            id="vehicle-id"
            name="vehicleId"
            type="text"
            value={vehicleId}
            onChange={(event) => setVehicleId(event.target.value)}
            required
            className="glass-input w-full px-4 py-2 rounded-md bg-[#111] text-white border border-gray-600 focus:ring-2 focus:ring-red-600 outline-none transition"
            placeholder="Enter vehicle ID"
          />
        </div>

        <div className="mb-6">
          <label
            htmlFor="vehicle-password"
            className="block text-sm font-medium mb-1 text-gray-300"
          >
            Password
          </label>
          <input
            id="vehicle-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            className="glass-input w-full px-4 py-2 rounded-md bg-[#111] text-white border border-gray-600 focus:ring-2 focus:ring-red-600 outline-none transition"
            placeholder="Enter password"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full py-2 text-lg font-semibold rounded-full"
            onClick={hitlogin}
            disabled = {(vehicleId == ""&& password == "")}
        >
          Login
        </Button>
      </form>
      </main>
    </div>
  );
}
