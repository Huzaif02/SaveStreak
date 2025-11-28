import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, PiggyBank, TrendingUp, Trophy, Sparkles, Shield, Target } from "lucide-react";

const loginSchema = z.object({
  phone: z.string().regex(/^[0-9]{10}$/, "Phone must be 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^[0-9]{10}$/, "Phone must be 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [, navigate] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  if (user) {
    navigate("/");
    return null;
  }

  const onLoginSubmit = (data: LoginFormData) => {
    loginMutation.mutate({
      phone: data.phone,
      password: data.password,
    });
  };

  const onRegisterSubmit = (data: RegisterFormData) => {
    registerMutation.mutate({
      name: data.name,
      phone: data.phone,
      password: data.password,
      confirmPassword: data.confirmPassword,
    });
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  const features = [
    {
      icon: PiggyBank,
      title: "Smart Savings",
      description: "Track your savings with our virtual piggy bank and earn time-based rewards",
    },
    {
      icon: TrendingUp,
      title: "AI Insights",
      description: "Get personalized spending analysis and budget recommendations powered by AI",
    },
    {
      icon: Trophy,
      title: "Compete & Win",
      description: "Climb the leaderboard and unlock achievements as you build better habits",
    },
    {
      icon: Target,
      title: "Track Everything",
      description: "Record every transaction with mandatory notes to stay mindful of spending",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Column - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <PiggyBank className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-heading font-bold text-foreground">SaveStreak</h1>
              <p className="text-sm text-muted-foreground">Gamified Personal Finance</p>
            </div>
          </div>

          <Card className="border-card-border">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-heading">
                {activeTab === "login" ? "Welcome back" : "Create account"}
              </CardTitle>
              <CardDescription>
                {activeTab === "login"
                  ? "Enter your credentials to continue your saving journey"
                  : "Start your journey to better financial habits"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "login" | "register")}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login" data-testid="tab-login">Sign In</TabsTrigger>
                  <TabsTrigger value="register" data-testid="tab-register">Sign Up</TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="mt-0">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                      <FormField
                        control={loginForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="10-digit phone number"
                                maxLength={10}
                                data-testid="input-login-phone"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Enter your password"
                                data-testid="input-login-password"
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
                        disabled={loginMutation.isPending}
                        data-testid="button-login-submit"
                      >
                        {loginMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          "Sign In"
                        )}
                      </Button>
                    </form>
                  </Form>

                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Don't have an account?{" "}
                    <button
                      onClick={() => {
                        setActiveTab("register");
                        registerForm.reset();
                      }}
                      className="text-primary hover:underline font-medium"
                      data-testid="link-to-register"
                    >
                      Sign up now
                    </button>
                  </p>
                </TabsContent>

                <TabsContent value="register" className="mt-0">
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                      <FormField
                        control={registerForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter your full name"
                                data-testid="input-register-name"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="10-digit phone number"
                                maxLength={10}
                                data-testid="input-register-phone"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Minimum 6 characters"
                                data-testid="input-register-password"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registerForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Re-enter your password"
                                data-testid="input-register-confirm-password"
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
                        disabled={registerMutation.isPending}
                        data-testid="button-register-submit"
                      >
                        {registerMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating account...
                          </>
                        ) : (
                          "Create Account"
                        )}
                      </Button>
                    </form>
                  </Form>

                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Already have an account?{" "}
                    <button
                      onClick={() => {
                        setActiveTab("login");
                        loginForm.reset();
                      }}
                      className="text-primary hover:underline font-medium"
                      data-testid="link-to-login"
                    >
                      Sign in instead
                    </button>
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>Your data is encrypted and secure</span>
          </div>
        </div>
      </div>

      {/* Right Column - Hero Section */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/10 via-trust/10 to-reward/10 items-center justify-center p-12 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-20 right-20 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-32 left-20 w-40 h-40 bg-trust/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-reward/20 rounded-full blur-2xl" />

        <div className="relative z-10 max-w-lg">
          {/* Main Hero Content */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-reward/20 text-reward-foreground px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-reward" />
              <span className="text-sm font-medium">Start earning rewards today</span>
            </div>
            <h2 className="text-4xl font-heading font-bold text-foreground mb-4 leading-tight">
              Transform Your{" "}
              <span className="text-primary">Saving Habits</span> Into a Game
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of users who have turned mundane expense tracking into an exciting 
              journey of achievements, rewards, and financial growth.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-card/80 backdrop-blur-sm rounded-xl p-4 border border-card-border"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="mt-8 flex items-center gap-8">
            <div>
              <p className="text-3xl font-heading font-bold text-primary">10K+</p>
              <p className="text-sm text-muted-foreground">Active Savers</p>
            </div>
            <div>
              <p className="text-3xl font-heading font-bold text-trust">₹2Cr+</p>
              <p className="text-sm text-muted-foreground">Total Saved</p>
            </div>
            <div>
              <p className="text-3xl font-heading font-bold text-reward">50K+</p>
              <p className="text-sm text-muted-foreground">Badges Earned</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
