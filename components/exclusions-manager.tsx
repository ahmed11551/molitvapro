"use client";

import { useState, useEffect } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Exclusion {
  id: string;
  exclusion_type: "haid" | "nifas" | "safar";
  start_date: string;
  end_date: string;
  notes: string | null;
}

const EXCLUSION_TYPES = {
  haid: "Haid (Menstruation)",
  nifas: "Nifas (Postpartum)",
  safar: "Safar (Travel)",
} as const;

export default function ExclusionsManager({ userId }: { userId: string }) {
  const [exclusions, setExclusions] = useState<Exclusion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExclusion, setEditingExclusion] = useState<Exclusion | null>(null);
  const [formData, setFormData] = useState({
    exclusion_type: "haid" as "haid" | "nifas" | "safar",
    start_date: "",
    end_date: "",
    notes: "",
  });
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    loadExclusions();
  }, []);

  const loadExclusions = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("exclusions")
        .select("*")
        .eq("user_id", userId)
        .order("start_date", { ascending: false });

      if (error) throw error;
      setExclusions(data || []);
    } catch (error) {
      console.error("Error loading exclusions:", error);
      toast({
        title: "Error",
        description: "Failed to load exclusions",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.start_date || !formData.end_date) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      toast({
        title: "Error",
        description: "End date must be after start date",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingExclusion) {
        const { error } = await supabase
          .from("exclusions")
          .update({
            exclusion_type: formData.exclusion_type,
            start_date: formData.start_date,
            end_date: formData.end_date,
            notes: formData.notes || null,
          })
          .eq("id", editingExclusion.id)
          .eq("user_id", userId);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Exclusion updated successfully",
        });
      } else {
        const { error } = await supabase
          .from("exclusions")
          .insert({
            user_id: userId,
            exclusion_type: formData.exclusion_type,
            start_date: formData.start_date,
            end_date: formData.end_date,
            notes: formData.notes || null,
          });

        if (error) throw error;

        toast({
          title: "Success",
          description: "Exclusion added successfully",
        });
      }

      setIsDialogOpen(false);
      resetForm();
      await loadExclusions();
      
      // Trigger debt recalculation
      await fetch("/api/prayer-debt");
    } catch (error) {
      console.error("Error saving exclusion:", error);
      toast({
        title: "Error",
        description: "Failed to save exclusion",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this exclusion?")) {
      return;
    }

    try {
      const { error } = await supabase
        .from("exclusions")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Exclusion deleted successfully",
      });

      await loadExclusions();
      
      // Trigger debt recalculation
      await fetch("/api/prayer-debt");
    } catch (error) {
      console.error("Error deleting exclusion:", error);
      toast({
        title: "Error",
        description: "Failed to delete exclusion",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (exclusion: Exclusion) => {
    setEditingExclusion(exclusion);
    setFormData({
      exclusion_type: exclusion.exclusion_type,
      start_date: exclusion.start_date,
      end_date: exclusion.end_date,
      notes: exclusion.notes || "",
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      exclusion_type: "haid",
      start_date: "",
      end_date: "",
      notes: "",
    });
    setEditingExclusion(null);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    resetForm();
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Exclusions</CardTitle>
            <CardDescription>
              Manage periods when prayers are not required (Haid, Nifas, Safar)
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Exclusion
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingExclusion ? "Edit Exclusion" : "Add Exclusion"}
                </DialogTitle>
                <DialogDescription>
                  Add a period when prayers are not required. This will be excluded from your debt calculation.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="exclusion_type">Type</Label>
                    <Select
                      value={formData.exclusion_type}
                      onValueChange={(value: "haid" | "nifas" | "safar") =>
                        setFormData({ ...formData, exclusion_type: value })
                      }
                    >
                      <SelectTrigger id="exclusion_type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="haid">Haid (Menstruation)</SelectItem>
                        <SelectItem value="nifas">Nifas (Postpartum)</SelectItem>
                        <SelectItem value="safar">Safar (Travel)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input
                      id="start_date"
                      type="date"
                      required
                      value={formData.start_date}
                      onChange={(e) =>
                        setFormData({ ...formData, start_date: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                      id="end_date"
                      type="date"
                      required
                      value={formData.end_date}
                      onChange={(e) =>
                        setFormData({ ...formData, end_date: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      placeholder="Add any additional notes..."
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDialogClose}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingExclusion ? "Update" : "Add"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            Loading exclusions...
          </div>
        ) : exclusions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No exclusions added yet.</p>
            <p className="text-sm mt-2">
              Add exclusions to exclude periods from your debt calculation.
            </p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exclusions.map((exclusion) => (
                  <TableRow key={exclusion.id}>
                    <TableCell>
                      <Badge variant="outline">
                        {EXCLUSION_TYPES[exclusion.exclusion_type]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(exclusion.start_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {new Date(exclusion.end_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {exclusion.notes || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(exclusion)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(exclusion.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

