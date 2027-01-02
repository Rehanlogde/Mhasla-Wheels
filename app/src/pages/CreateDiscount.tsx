import { adminFetch } from "@/lib/adminFetch";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const inputClass = "glass-input w-full p-2 bg-[#222] border border-gray-700 rounded text-white [color-scheme:dark]";

export default function CreateDiscount() {
  const [discountRate, setDiscountRate] = useState<number | "">("");
  const [expDate, setExpDate] = useState(null);
  const [expTime, setExpTime] = useState(null);
  const [isForAllUser, setIsForAllUser] = useState(false);
  const [discountlist, setdiscountlist] = useState([])
  const handleSubmit = async(e) => {
    e.preventDefault()
    console.log({ discountRate, expDate, expTime, isForAllUser });
    await createDiscount()
  };
useEffect(() => {
  void getDiscounts();
}, []);

const getDiscounts = async () => {
    var response = await adminFetch("/api/functions/get-discounts-for-admin",{
      headers : {
        'Authorization' : 'none'
      },
      method : 'GET'
    })
    var finalresponse = await response.json()

    if (response.status == 200) {
         setdiscountlist(finalresponse['discountData'])
        console.log(finalresponse['discounts'])
         toast.success("Available discounts listed")
    }
    else if (response.status == 404) {
      toast.error("There are no discounts in the system")
    }
    
}
  const createDiscount = async ()=>{
    var response = await adminFetch("/api/functions/create-discount",{
      headers : {
        'Content-Type' :'application/json'
      },
      method : 'POST',
      body : JSON.stringify({
        expDate,
        discountRate,
        expTime,
        isForAllUser
      })
    })
console.log("Api hit completed !")

    var finalresponse = await response.json()

    if (response.status == 200) {
      toast.success(finalresponse['message'])
      await new Promise(resolve => setTimeout(resolve, 1500))
      window.location.reload()
    }
    else if(response.status == 409)
    {
      
      toast.error(finalresponse['message'])
    }
    else if(response.status == 500){
      
      toast.error(finalresponse['message'])
    }
    else{
      alert("Unexpected interruption ! Please check your internet connection and retry")
    }
  }


  return (
    <div className="mx-auto max-w-5xl space-y-6">
    <div className="glass-panel max-w-md mx-auto mt-8 bg-[#18181b] p-6 rounded-xl shadow-lg border border-gray-800">
      <h2 className="text-xl font-bold mb-4 text-red-500">Create Discount</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block font-medium">
          Discount rate (%)
          <input
            type="number"
            step={1}
            className={inputClass}
            value={discountRate}
            onChange={e => setDiscountRate(e.target.value === "" ? "" : e.target.valueAsNumber)}
            required
          />
        </label>
        <label className="block font-medium">
          Expiry date
          <input
            type="date"
            className={inputClass}
            value={expDate}
            onChange={e => setExpDate(e.target.value)}
            required
          />
        </label>
        <label className="block font-medium">
          Expiry time
          <input
            type="time"
            className={inputClass}
            value={expTime}
            onChange={e => setExpTime(e.target.value)}
            required
          />
        </label>
        <label className="flex items-center gap-2 font-medium">
          <input
            type="checkbox"
            className="accent-red-600"
            checked={isForAllUser}
            onChange={e => setIsForAllUser(e.target.checked)}
          />
          For all users ({isForAllUser ? "Yes" : "No"})
        </label>
        <Button type="submit" variant="primary">Submit</Button>
      </form>
    </div>

    <section className="glass-panel p-6" aria-labelledby="system-discounts">
      <h2 id="system-discounts" className="mb-4 text-xl font-bold text-red-500">Discount Data in System</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {[true, false].map((isActive) => {
          const discounts = discountlist.filter((discount) => discount.is_active === isActive);
          const category = isActive ? "Active" : "Inactive";

          return (
            <div key={category}>
              <h3 className={`mb-3 font-semibold ${isActive ? "text-green-400" : "text-gray-400"}`}>{category}</h3>
              {discounts.length === 0 ? (
                <p className="text-sm text-gray-400">No {category.toLowerCase()} discounts.</p>
              ) : (
                <ul className="space-y-3">
                  {discounts.map((discount) => (
                    <li key={discount.discount_id} className="rounded-xl border border-white/10 bg-white/5 p-4">
                      <p className="font-semibold">{discount.percent_of_discount}% off</p>
                      <dl className="mt-2 space-y-1 text-sm text-gray-300">
                        <div><dt className="inline">Discount ID</dt> <dd className="inline">#{discount.discount_id}</dd></div>
                        <div><dt className="inline">Created</dt> <dd className="inline">{discount.created_at?.split("T")[0] || "—"}</dd></div>
                        <div><dt className="inline">Expires</dt> <dd className="inline">{discount.expiry_date ? [discount.expiry_date.split("T")[0], discount.expiry_time].filter(Boolean).join(" ") : "No expiry date"}</dd></div>
                        <div><dt className="inline">For all users</dt> <dd className="inline">{discount.to_pop_up ? "Yes" : "No"}</dd></div>
                      </dl>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
    </div>
  );
}
