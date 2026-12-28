import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const inputClass = "glass-input w-full p-2 bg-[#222] border border-gray-700 rounded text-white [color-scheme:dark]";

export default function CreateDiscount() {
  const [discountRate, setDiscountRate] = useState<number | "">("");
  const [expDate, setExpDate] = useState("");
  const [expTime, setExpTime] = useState("");
  const [isForAllUser, setIsForAllUser] = useState(false);

  const handleSubmit = async(e) => {
    e.preventDefault()
    console.log({ discountRate, expDate, expTime, isForAllUser });
    await createDiscount()
  };

  const createDiscount = async ()=>{
    var response = await fetch("/api/functions/create-discount",{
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
          Show to users ({isForAllUser ? "Yes" : "No"})
        </label>
        <Button type="submit" variant="primary">Submit</Button>
      </form>
    </div>
  );
}
