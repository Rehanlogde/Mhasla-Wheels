import { Button } from "@/components/ui/button";
import "./DiscountModal.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface Discount {
  discount_id: number | string;
  percent_of_discount: number | string;
  expiry_date: string | null;
  expiry_time: string | null;
}

interface DiscountModalProps {
  discount: Discount;
  onClaimButton: (discount: Discount) => void;
  onRejectButton: (discount: Discount) => void;
  onClose: () => void;
}

export default function DiscountModal({
  discount,
  onClaimButton,
  onRejectButton,
  onClose,
}: DiscountModalProps) {
  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="z-[60] w-[calc(100%-2rem)] max-w-sm border-0 bg-transparent p-0 text-white shadow-none data-[state=open]:animate-none">
        <div key={discount.discount_id} className="discount-card-flip glass-panel glass-dialog grid gap-4 rounded-xl p-6">
          <DialogHeader className="pr-6">
            <DialogTitle className="text-xl text-red-400">
              {discount.percent_of_discount}% off
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              {discount.expiry_date
                ? `Expires on ${discount.expiry_date.split("T")[0]}${discount.expiry_time ? ` at ${discount.expiry_time}` : ""}`
                : "No expiry date"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onRejectButton(discount)}>
              Reject
            </Button>
            <Button type="button" variant="primary" onClick={() => onClaimButton(discount)}>
              Claim
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
