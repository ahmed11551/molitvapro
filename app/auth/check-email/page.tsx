import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function CheckEmailPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-primary/5 to-accent/5">
      <div className="w-full max-w-sm">
        <Card className="border-border shadow-lg text-center">
          <CardHeader className="bg-gradient-to-r from-primary to-primary-light text-white">
            <CardTitle className="text-2xl">Check Your Email</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <CardDescription className="text-base mb-4">
              We&apos;ve sent a confirmation link to your email. Click the link to verify your account and get started.
            </CardDescription>
            <div className="space-y-4">
              <p className="text-sm text-muted">
                Once confirmed, you can access your prayer tracker dashboard.
              </p>
              <Link href="/auth/login">
                <Button className="w-full bg-primary hover:bg-primary-light">
                  Back to Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
