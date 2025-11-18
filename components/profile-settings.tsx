"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface ProfileSettingsProps {
  userId: string;
  profile: {
    gender: string;
    birth_date: string;
    bulugh_age: number;
  };
  onUpdate?: () => void;
}

export default function ProfileSettings({ userId, profile, onUpdate }: ProfileSettingsProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    gender: profile.gender,
    birth_date: profile.birth_date,
    bulugh_age: profile.bulugh_age.toString(),
  });
  const supabase = createClient();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          gender: formData.gender,
          birth_date: formData.birth_date,
          bulugh_age: parseInt(formData.bulugh_age),
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });

      // Trigger debt recalculation after profile update
      await fetch("/api/prayer-debt");

      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
        <CardDescription>
          Update your profile information. Changes will affect your debt calculation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select
              value={formData.gender}
              onValueChange={(value) =>
                setFormData({ ...formData, gender: value })
              }
            >
              <SelectTrigger id="gender">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="birth_date">Birth Date</Label>
            <Input
              id="birth_date"
              type="date"
              required
              value={formData.birth_date}
              onChange={(e) =>
                setFormData({ ...formData, birth_date: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bulugh_age">Bulugh Age (years)</Label>
            <Input
              id="bulugh_age"
              type="number"
              min="12"
              max="18"
              required
              value={formData.bulugh_age}
              onChange={(e) =>
                setFormData({ ...formData, bulugh_age: e.target.value })
              }
            />
            <p className="text-sm text-muted-foreground">
              The age at which you reached puberty (typically 15 for males, 9-15 for females)
            </p>
          </div>

          <Button type="submit" disabled={isSaving} className="w-full">
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

