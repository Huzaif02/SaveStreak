import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Wallet, Plus, Trash2, Check } from "lucide-react";
import { Loader2 } from "lucide-react";

const upiIdSchema = z.object({
  upiId: z.string().regex(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/, "Invalid UPI format (e.g., user@bankname)"),
});

type UpiIdFormData = z.infer<typeof upiIdSchema>;

interface UserBalance {
  id: number;
  userId: number;
  balance: string;
  updatedAt: string;
}

interface UpiIdData {
  id: number;
  userId: number;
  upiId: string;
  isDefault: boolean;
  createdAt: string;
}

export default function AccountPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);

  const form = useForm<UpiIdFormData>({
    resolver: zodResolver(upiIdSchema),
    defaultValues: {
      upiId: "",
    },
  });

  // Fetch user balance
  const { data: balance, isLoading: balanceLoading } = useQuery<UserBalance>({
    queryKey: ["/api/user-balance"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/user-balance");
      return res.json();
    },
  });

  // Fetch user UPI IDs
  const { data: upiIdsList = [], isLoading: upiLoading, refetch } = useQuery<UpiIdData[]>({
    queryKey: ["/api/upi-ids"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/upi-ids");
      return res.json();
    },
  });

  // Create UPI ID mutation
  const createMutation = useMutation({
    mutationFn: async (data: UpiIdFormData) => {
      const res = await apiRequest("POST", "/api/upi-ids", {
        upiId: data.upiId,
        isDefault: upiIdsList.length === 0,
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "UPI ID added successfully" });
      form.reset();
      setShowForm(false);
      refetch();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Delete UPI ID mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/upi-ids/${id}`);
    },
    onSuccess: () => {
      toast({ title: "UPI ID removed" });
      refetch();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Set default UPI ID mutation
  const setDefaultMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("POST", `/api/upi-ids/${id}/default`);
    },
    onSuccess: () => {
      toast({ title: "Default UPI ID updated" });
      refetch();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: UpiIdFormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Account Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account and payment methods</p>
      </div>

      {/* Balance Card */}
      {balanceLoading ? (
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="pt-6">
            <Loader2 className="w-6 h-6 animate-spin" />
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Account Balance</CardTitle>
                  <CardDescription>Available balance for transactions</CardDescription>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-heading font-bold text-primary">
                  ₹{parseFloat(balance?.balance || "0").toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* UPI IDs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-heading font-bold text-foreground">UPI IDs</h2>
            <p className="text-muted-foreground text-sm mt-1">Manage your payment identifiers</p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            data-testid="button-add-upi"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Add UPI ID
          </Button>
        </div>

        {/* Add UPI ID Form */}
        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Add New UPI ID</CardTitle>
              <CardDescription>Enter your UPI ID in the format: user@bankname</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="upiId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>UPI ID</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="john.doe@okhdfcbank"
                            data-testid="input-upi-id"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                      data-testid="button-save-upi"
                    >
                      {createMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Adding...
                        </>
                      ) : (
                        "Add UPI ID"
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                      disabled={createMutation.isPending}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}

        {/* UPI IDs List */}
        {upiLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : upiIdsList.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No UPI IDs added yet. Click "Add UPI ID" to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {upiIdsList.map((upiItem) => (
              <Card key={upiItem.id} className="relative">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{upiItem.upiId}</p>
                      <p className="text-sm text-muted-foreground">
                        Created on {new Date(upiItem.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {upiItem.isDefault && (
                        <div className="flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                          <Check className="w-4 h-4" />
                          Default
                        </div>
                      )}
                      {!upiItem.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDefaultMutation.mutate(upiItem.id)}
                          disabled={setDefaultMutation.isPending}
                          data-testid={`button-set-default-${upiItem.id}`}
                        >
                          Set Default
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(upiItem.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-upi-${upiItem.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
