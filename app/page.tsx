import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-background to-accent/20">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-24">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Qaза Namaz
            </h1>
            <p className="text-xl text-muted max-w-2xl mx-auto">
              Track, calculate, and plan repayment of missed obligatory prayers with intelligent AI-powered schedules
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/auth/sign-up">
              <Button size="lg" className="bg-primary hover:bg-primary-light">
                Get Started
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline">
                Sign In
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white/50 backdrop-blur rounded-lg p-6 border border-border">
              <div className="text-3xl font-bold text-primary mb-2">📊</div>
              <h3 className="font-semibold text-lg mb-2">Accurate Calculation</h3>
              <p className="text-sm text-muted">
                Calculate missed prayers from Bulugh with Islamic calendar precision
              </p>
            </div>
            <div className="bg-white/50 backdrop-blur rounded-lg p-6 border border-border">
              <div className="text-3xl font-bold text-primary mb-2">📅</div>
              <h3 className="font-semibold text-lg mb-2">Smart Scheduling</h3>
              <p className="text-sm text-muted">
                AI-powered repayment plans tailored to your capacity and lifestyle
              </p>
            </div>
            <div className="bg-white/50 backdrop-blur rounded-lg p-6 border border-border">
              <div className="text-3xl font-bold text-primary mb-2">🤝</div>
              <h3 className="font-semibold text-lg mb-2">Community Support</h3>
              <p className="text-sm text-muted">
                Share your progress and give access to trusted friends and family
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
