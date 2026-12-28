import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export interface MatchingCustomer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
}

interface MatchingCustomersModalProps {
  matchingcustname: MatchingCustomer[];
  open: boolean;
  onClose: () => void;
  onSelect: (customer: MatchingCustomer) => void;
}

export default function MatchingCustomersModal({
  matchingcustname,
  open,
  onClose,
  onSelect,
}: MatchingCustomersModalProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <DialogContent
        className="glass-panel glass-dialog w-[calc(100%-2rem)] text-white"
        aria-describedby={undefined}
      >
        <DialogTitle className="pr-6 text-xl text-red-400">Matching customers</DialogTitle>
        {matchingcustname.length === 0 ? (
          <p className="text-gray-300">No matching customers found.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {matchingcustname.map((customer, index) => (
              <li key={`${customer.name}-${index}`}>
                <button
                  type="button"
                  onClick={() => onSelect(customer)}
                  className="grid w-full gap-1 break-words rounded-lg px-3 py-3 text-left hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
                >
                  <span className="font-semibold">{customer.name}</span>
                  <span className="text-sm text-gray-300">{customer.phone || "No phone number"}</span>
                  <span className="text-sm text-gray-300">{customer.email || "No email address"}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
