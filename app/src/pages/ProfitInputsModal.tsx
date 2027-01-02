import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Head } from "react-day-picker";

export interface ProfitInputs {
  leadfrom: string;
  cngcost: number;
  driverfee: number;
  totalfare: number;
  self: boolean;
  iscreditused: boolean;
}

interface ProfitInputsModalProps {
  route: string;
  fare: number;
  self: boolean;
  isdiscountused : boolean;
  iscreditsused?: boolean | null;
  onSubmit?: (inputs: ProfitInputs) => void;
}

export default function ProfitInputsModal({
  route,
  fare,
  self,
  iscreditsused,
  isdiscountused,
  onSubmit,
}: ProfitInputsModalProps) {
  const fieldClass = "glass-input w-full px-3";
  const iscreditused = iscreditsused === true;
  const is_discount_used = isdiscountused === true;
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    onSubmit?.({
      leadfrom: String(data.get("leadfrom")).trim(),
      cngcost: Number(data.get("cngcost")),
      driverfee: Number(data.get("driverfee")),
      totalfare: fare,
      self,
      iscreditused,
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="primary" className="shrink-0">
          Calculate Profit
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-panel glass-dialog z-[60] w-[calc(100%-2rem)] text-white">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="text-xl text-red-400">Calculate Profit</DialogTitle>
          <DialogDescription className="break-words text-gray-300">{route}</DialogDescription>
        </DialogHeader>

        <form className="grid gap-4 text-sm" onSubmit={handleSubmit}>
          <label className="grid gap-1.5">
            Lead source
            <input name="leadfrom" className={fieldClass} required pattern=".*\S.*" />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5">
              CNG cost (₹)
              <input name="cngcost" type="number" min="0" step="0.01" className={fieldClass} required />
            </label>
            <label className="grid gap-1.5">
              Driver fee (₹)
              <input name="driverfee" type="number" min="0" step="0.01" className={fieldClass} required />
            </label>
            <label className="grid gap-1.5">
              Total fare (₹)
              <input name="totalfare" type="number" value={fare} className={fieldClass} readOnly />
            </label>
            <label className="grid gap-1.5">
              Self
              <select name="self" value={String(self)} className={fieldClass} disabled>
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </label>
            <label className="grid gap-1.5">
              Credits used
              <input className={fieldClass} value={iscreditused ? "Yes" : "No"} readOnly />
            </label>
            
            <label className="grid gap-1.5">
              Discount used
              <input className={fieldClass} value={isdiscountused ? "Yes" : "No"} readOnly />
            </label>
          </div>

          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" variant="primary">Calculate Profit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
