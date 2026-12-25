import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Link, useNavigate } from "react-router-dom";
import { loginSchema, getLoginDestination } from "@/lib/loginAccess";
import { ArrowLeft } from "lucide-react";
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const parsed = loginSchema.safeParse({ email: email.trim(), password });
      if (!parsed.success) throw new Error("Vul een geldig e-mailadres en je wachtwoord in.");
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: parsed.data.email!, password: parsed.data.password! });
      if (signInError) throw new Error("Inloggen mislukt. Controleer je gegevens of probeer het later opnieuw.");
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Je sessie kon niet worden gecontroleerd. Probeer opnieuw in te loggen.");
      const { data: admin, error: adminError } = await supabase.rpc("verify_admin_access");
      if (!adminError && admin === true) {
        navigate("/dashboard", { replace: true });
        return;
      }
      const { data: partners, error: partnerError } = await supabase.from("partner_memberships")
        .select("id").eq("user_id", user.id).eq("payment_status", "paid").limit(1);
      const destination = getLoginDestination(adminError ? false : admin, !partnerError && Boolean(partners?.length));
      if (!destination) {
        await supabase.auth.signOut();
        throw new Error("Je account heeft geen toegang tot een dashboard.");
      }
      navigate(destination, { replace: true });
    } catch (error: unknown) {
      toast({ title: "Inloggen mislukt", description: error instanceof Error ? error.message : "Probeer het later opnieuw.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };
  return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-primary/5 to-secondary/5 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Terug naar home
          </Link>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">Inloggen</CardTitle>
            <CardDescription className="text-center">
              Log in als admin of partner
            </CardDescription>
            
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
                <Input id="email" type="email" placeholder="Je e-mailadres" autoComplete="username" disabled={loading} value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Wachtwoord <span className="text-destructive">*</span></Label>
                <Input id="password" type="password" autoComplete="current-password" disabled={loading} value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Bezig..." : "Inloggen"}
                </Button>

              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>;
};
export default Login;