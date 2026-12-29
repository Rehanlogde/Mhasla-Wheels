import { Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export interface BookingDiscount {
  discount_id: number | string;
  percent_of_discount: number | string;
}

interface BookingDiscountModalProps {
  discounts: BookingDiscount[];
  onSelect: (discount: BookingDiscount) => void;
}

export default function BookingDiscountModal({ discounts, onSelect }: BookingDiscountModalProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="w-full border-amber-400/40 text-amber-300 sm:w-auto">
          <Tag aria-hidden="true" />
          Available discounts ({discounts.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-panel glass-dialog z-[60] w-[calc(100%-2rem)] text-white" aria-describedby={undefined}>
        <DialogTitle className="pr-6 text-xl text-amber-300">Available discounts</DialogTitle>
        <ul className="grid gap-2">
          {discounts.map((discount) => (
            <li key={discount.discount_id}>
              <DialogClose asChild>
                <button
                  type="button"
                  onClick={() => onSelect(discount)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-left hover:bg-amber-400/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <span className="flex items-center gap-2 font-semibold text-amber-300">
                    <Tag className="h-4 w-4" aria-hidden="true" />
                    {discount.percent_of_discount}% off
                  </span>
                  <span className="text-sm text-gray-200">Select</span>
                </button>
              </DialogClose>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
