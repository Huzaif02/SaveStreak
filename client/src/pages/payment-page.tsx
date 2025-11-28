import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Smartphone, QrCode, Loader2, Send, AlertCircle } from "lucide-react";

const paymentSchema = z.object({
  receiverUpi: z.string()
    .min(1, "UPI ID is required")
    .regex(/^[a-zA-Z0-9._-]+@[a-zA-Z]+$/, "Invalid UPI ID format (e.g., name@upi)"),
  amount: z.string()
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),
  note: z.string().min(3, "Note must be at least 3 characters (required for tracking)"),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export default function PaymentPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showQrMode, setShowQrMode] = useState(false);
  const { toast } = useToast();

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      receiverUpi: "",
      amount: "",
      note: "",
    },
  });

  const paymentMutation = useMutation({
    mutationFn: async (data: PaymentFormData) => {
      const res = await apiRequest("POST", "/api/upi-payment", {
        receiverUpi: data.receiverUpi,
        amount: data.amount,
        note: data.note,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/upi-payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Payment sent successfully!",
        description: "Your payment has been recorded.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Payment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PaymentFormData) => {
    paymentMutation.mutate(data);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Send Payment</h1>
        <p className="text-muted-foreground">Send money via UPI and track your payments</p>
      </div>

      {/* Quick Send Card */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Card className="bg-gradient-to-br from-primary/10 to-trust/10 border-primary/20 cursor-pointer hover-elevate">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                  <Smartphone className="h-7 w-7 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-heading font-bold text-foreground">Send Money Now</h3>
                  <p className="text-sm text-muted-foreground">Transfer via UPI with expense tracking</p>
                </div>
                <Send className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send UPI Payment</DialogTitle>
            <DialogDescription>
              Enter recipient UPI ID and amount. A note is required to track your expenditure.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Mode Toggle */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={!showQrMode ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowQrMode(false)}
                  data-testid="button-upi-mode"
                >
                  Enter UPI ID
                </Button>
                <Button
                  type="button"
                  variant={showQrMode ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowQrMode(true)}
                  data-testid="button-qr-mode"
                >
                  <QrCode className="h-4 w-4 mr-1" />
                  QR Code
                </Button>
              </div>

              {showQrMode && (
                <div className="bg-muted/50 rounded-lg p-6 text-center">
                  <QrCode className="h-24 w-24 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Use your phone's camera to scan the QR code. The UPI ID will be automatically filled.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    data-testid="button-open-camera"
                  >
                    Open Camera
                  </Button>
                </div>
              )}

              {!showQrMode && (
                <>
                  <FormField
                    control={form.control}
                    name="receiverUpi"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Receiver's UPI ID</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="recipient@upi"
                            data-testid="input-receiver-upi"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount (Rs.)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            data-testid="input-payment-amount"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>What was this payment for? (Required)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., Grocery shopping, Rent payment, etc."
                            className="resize-none"
                            data-testid="input-payment-note"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={paymentMutation.isPending}
                    data-testid="button-send-payment"
                  >
                    {paymentMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Payment
                      </>
                    )}
                  </Button>
                </>
              )}
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              How it works
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>1. Enter the receiver's UPI ID</p>
            <p>2. Specify the payment amount</p>
            <p>3. Add a note about what the payment was for</p>
            <p>4. Confirm and send the payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Benefits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>✓ Track all your payments automatically</p>
            <p>✓ Earn points for each transaction</p>
            <p>✓ Maintain your saving streak</p>
            <p>✓ Get insights on your spending</p>
          </CardContent>
        </Card>
      </div>

      {/* UPI Tips */}
      <Card className="bg-trust/5 border-trust/20">
        <CardHeader>
          <CardTitle className="text-base">UPI ID Format Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li>• Standard format: <code className="bg-muted px-2 py-1 rounded">username@upi</code></li>
            <li>• Bank specific: <code className="bg-muted px-2 py-1 rounded">username@bankname</code></li>
            <li>• Phone based: <code className="bg-muted px-2 py-1 rounded">9876543210@bankname</code></li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
