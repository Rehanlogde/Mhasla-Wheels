import { adminFetch } from "@/lib/adminFetch";
import { useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const profitCurrency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

function sumFounderProfit(rows: { founder_profit?: number | string | null }[]) {
    return rows.reduce((total, row) => {
        const amount = Number(row.founder_profit);
        return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);
}

function sumOpmProfit(rows: { opm_profit?: number | string | null }[]) {
    return rows.reduce((total, row) => {
        const amount = Number(row.opm_profit);
        return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);
}

export function showProfits() {
    const [profitsData, setprofitsdata] = useState([])
    
    useEffect(()=>{
        getProfits()   
         
    },[])
async   function getProfits() {

    
    var admintoken = localStorage.getItem("ADMIN_TOKEN")
    
    if (admintoken==null) {
        window.location.href =  "/admin/login"
        return
    }
    var response = await adminFetch("/api/functions/get-profits", {
            headers : {
                'Authorization' : admintoken
            }
        })
        var finalresponse = await response.json()

                if (response.status == 200) {
                   setprofitsdata(finalresponse['profitsData']) 
            }
            else if (response.status == 404) {
                toast.error("No proits are calculated")
            }
            else if(response.status == 401){
                toast.error(finalresponse['message'])
            }
            else if(response.status == 500)
            {
                toast.error(finalresponse['message'])
            }
            else{
                toast.error("Try again")
                console.log("Error !")
            }
    }

    return (
      <section className="mx-auto w-full max-w-6xl space-y-5" aria-labelledby="profits-heading">
        <h1 id="profits-heading" className="text-2xl font-bold text-red-400">
          Booking Profits
        </h1>

        {Array.isArray(profitsData) && profitsData.length > 0 && (
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="glass-panel p-5">
              <dt className="text-sm text-gray-300">Total founder profit</dt>
              <dd className="mt-1 text-2xl font-semibold text-emerald-300">
                {profitCurrency.format(sumFounderProfit(profitsData))}
              </dd>
            </div>
            <div className="glass-panel p-5">
              <dt className="text-sm text-gray-300">Total OPM profit</dt>
              <dd className="mt-1 text-2xl font-semibold text-emerald-300">
                {profitCurrency.format(sumOpmProfit(profitsData))}
              </dd>
            </div>
          </dl>
        )}

        {!Array.isArray(profitsData) || profitsData.length === 0 ? (
          <p className="glass-panel p-5 text-gray-300">No booking profits to display.</p>
        ) : (
          <ul className="grid gap-4">
            {profitsData.map((profit) => {
              const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
              const amounts = [
                { label: "Total fare", value: profit.total_fare },
                { label: "Driver fee", value: profit.driverfee },
                { label: "Fuel cost", value: profit.cng_petrol_cost },
                { label: "Marketing cost", value: profit.marketing_cost },
                { label: "Maintenance cost", value: profit.maintenance_cost },
                { label: "Founder profit", value: profit.founder_profit },
                { label: "OPM profit", value: profit.opm_profit },
              ];

              return (
                <li key={profit.profitid ?? profit.bookingid ?? profit.booking_code} className="glass-panel p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="break-words text-lg font-semibold text-white">
                        {profit.pickup_location || "Pickup"} → {profit.drop_location || "Drop"}
                      </h2>
                      <p className="mt-1 break-words text-sm text-gray-300">
                        {[profit.booking_code, profit.name, profit.status].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-2">
                      <p className="text-xs text-gray-300">Net profit</p>
                      <p className="text-lg font-semibold text-emerald-300">
                        {profit.net_profit == null ? "—" : currency.format(Number(profit.net_profit))}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3 lg:grid-cols-4">
                    {amounts.map(({ label, value }) => (
                      <div key={label} className="min-w-0">
                        <dt className="text-sm text-gray-400">{label}</dt>
                        <dd className="mt-1 break-words font-medium text-white">
                          {value == null || value === "" ? "—" : currency.format(Number(value))}
                        </dd>
                      </div>
                    ))}
                    <div>
                      <dt className="text-sm text-gray-400">Credits used</dt>
                      <dd className="mt-1 font-medium text-white">
                        {profit.is_credit_used == null ? "—" : profit.is_credit_used ? "Yes" : "No"}
                      </dd>
                    </div>
                  </dl>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                    <div>
                      <dt className="text-sm text-gray-400">Departure</dt>
                      <dd className="mt-1 break-words text-sm text-white">
                        {[profit.depart_date?.split("T")[0], profit.depart_time].filter(Boolean).join(" · ") || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-400">Vehicle</dt>
                      <dd className="mt-1 break-words text-sm text-white">{profit.vehiclename || "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-400">Vehicle id</dt>
                      <dd className="mt-1 break-words text-sm text-white">{profit.vehicle_id || "—"}</dd>
                    </div>                 
                    <div>
                      <dt className="text-sm text-gray-400">Driver</dt>
                      <dd className="mt-1 break-words text-sm text-white">{profit.drivername || "—"}</dd>
                    </div>
                     <div>
                      <dt className="text-sm text-gray-400">self</dt>
                      <dd className="mt-1 break-words text-sm text-white">{profit.driver_self || "—"}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    );
}
