import { useState } from 'react';
import { CreditCard, Smartphone, Building2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

type PaymentMethod = 'debit' | 'credit' | 'upi';

interface PaymentFormProps {
  movieTitle: string;
  theaterName: string;
  showtime: string;
  selectedSeats: string[];
  totalAmount: number;
  onPaymentComplete: () => void;
  isProcessing: boolean;
}

export function PaymentForm({
  movieTitle,
  theaterName,
  showtime,
  selectedSeats,
  totalAmount,
  onPaymentComplete,
  isProcessing,
}: PaymentFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('debit');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [upiId, setUpiId] = useState('');

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : v;
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const isFormValid = () => {
    if (paymentMethod === 'upi') {
      return upiId.includes('@') && upiId.length > 3;
    }
    return (
      cardNumber.replace(/\s/g, '').length === 16 &&
      expiryDate.length === 5 &&
      cvv.length >= 3 &&
      cardName.length > 2
    );
  };

  const convenienceFee = Math.round(totalAmount * 0.018);
  const finalAmount = totalAmount + convenienceFee;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Booking Summary */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-lg">Booking Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Movie</p>
            <p className="font-semibold">{movieTitle}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Theater</p>
            <p className="font-medium">{theaterName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Showtime</p>
            <p className="font-medium">{showtime}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Seats ({selectedSeats.length})</p>
            <p className="font-medium">{selectedSeats.join(', ')}</p>
          </div>
          
          <Separator />
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Ticket Price</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Convenience Fee (1.8%)</span>
              <span>₹{convenienceFee.toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total Amount</span>
              <span className="text-primary">₹{finalAmount.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Select Payment Method</h3>
          <RadioGroup
            value={paymentMethod}
            onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
            className="grid grid-cols-3 gap-3"
          >
            <Label
              htmlFor="debit"
              className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                paymentMethod === 'debit'
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value="debit" id="debit" className="sr-only" />
              <CreditCard className="h-6 w-6" />
              <span className="text-sm font-medium">Debit Card</span>
            </Label>
            
            <Label
              htmlFor="credit"
              className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                paymentMethod === 'credit'
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value="credit" id="credit" className="sr-only" />
              <Building2 className="h-6 w-6" />
              <span className="text-sm font-medium">Credit Card</span>
            </Label>
            
            <Label
              htmlFor="upi"
              className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                paymentMethod === 'upi'
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value="upi" id="upi" className="sr-only" />
              <Smartphone className="h-6 w-6" />
              <span className="text-sm font-medium">UPI</span>
            </Label>
          </RadioGroup>
        </div>

        {/* Card Payment Form */}
        {(paymentMethod === 'debit' || paymentMethod === 'credit') && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                maxLength={19}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cardName">Name on Card</Label>
              <Input
                id="cardName"
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiry">Expiry Date</Label>
                <Input
                  id="expiry"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                  maxLength={5}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  type="password"
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  maxLength={4}
                />
              </div>
            </div>
          </div>
        )}

        {/* UPI Payment Form */}
        {paymentMethod === 'upi' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="upiId">UPI ID</Label>
              <Input
                id="upiId"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Enter your UPI ID (e.g., name@paytm, name@okicici, name@ybl)
            </p>
          </div>
        )}

        <Button
          onClick={onPaymentComplete}
          disabled={!isFormValid() || isProcessing}
          className="w-full h-12 text-lg"
        >
          {isProcessing ? (
            <span className="flex items-center gap-2">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Processing Payment...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Check className="h-5 w-5" />
              Pay ₹{finalAmount.toFixed(2)}
            </span>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Your payment is secured with 256-bit encryption
        </p>
      </div>
    </div>
  );
}
