'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useWithdraw } from '@/hooks/useWithdraw';
import { useBalance } from '@/hooks/useBalance';
import { Loader2, AlertCircle } from 'lucide-react';

interface WithdrawModalProps {
  open: boolean;
  onClose: () => void;
  escrowBalance: string;
}

export function WithdrawModal({ open, onClose, escrowBalance }: WithdrawModalProps) {
  const [amount, setAmount] = useState('');
  const { withdraw, isPending, error } = useWithdraw();
  const { refetch: refetchAllBalances } = useBalance();

  const escrowBalanceNum = parseFloat(escrowBalance || '0');

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      return;
    }

    try {
      await withdraw(amount);
      setAmount('');
      // Immediately refresh all balances so the UI reflects the withdrawal
      await refetchAllBalances();
      onClose();
    } catch (err) {
      console.error('Withdraw failed:', err);
    }
  };

  const handleMaxClick = () => {
    setAmount(escrowBalance);
  };

  const isValidAmount = amount && parseFloat(amount) > 0 && parseFloat(amount) <= escrowBalanceNum;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-white-20 text-white-primary">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Withdraw USDC</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Available Balance */}
          <div className="p-4 bg-zinc-800 rounded-lg border border-white-10">
            <p className="text-sm text-white-60 mb-1">Available Balance</p>
            <p className="text-3xl font-bold text-gold-accent">{escrowBalanceNum.toFixed(2)} USDC</p>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-sm text-white-60">Amount to Withdraw</label>
            <div className="relative">
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                max={escrowBalanceNum}
                min={0}
                step="0.01"
                className="bg-zinc-800 border-white-20 text-white-primary pr-20"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleMaxClick}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gold-accent hover:text-gold-accent/80 px-2 py-1 text-sm font-semibold"
              >
                MAX
              </Button>
            </div>
            {amount && parseFloat(amount) > escrowBalanceNum && (
              <p className="text-sm text-red-500">Insufficient balance</p>
            )}
          </div>

          {/* Gas Fee Notice */}
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-xs text-blue-400">
              You will need to pay gas fees for this transaction (approximately $0.10-0.50)
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <p className="text-sm text-red-500">{error.message || 'Withdrawal failed'}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleWithdraw}
              disabled={isPending || !isValidAmount}
              className="flex-1 bg-gold-accent text-black-primary hover:bg-gold-accent/90 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 rounded-lg font-semibold transition-all"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Withdrawing...
                </>
              ) : (
                'Withdraw'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="flex-1 border border-white-20 text-white-primary hover:bg-white-10 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 rounded-lg font-semibold transition-all"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
