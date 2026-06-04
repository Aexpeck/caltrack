import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { CustomFood } from "@/lib/store";
import { useStore } from "@/lib/store";

export interface CustomFoodFormValues {
  name: string;
  serving: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
}

const emptyForm: CustomFoodFormValues = {
  name: "",
  serving: "1 serving",
  calories: "",
  protein: "0",
  carbs: "0",
  fat: "0",
};

function foodToForm(f: CustomFood): CustomFoodFormValues {
  return {
    name: f.name,
    serving: f.serving,
    calories: String(f.calories),
    protein: String(f.protein),
    carbs: String(f.carbs),
    fat: String(f.fat),
  };
}

function validate(form: CustomFoodFormValues) {
  const errors: Partial<Record<keyof CustomFoodFormValues, string>> = {};
  if (!form.name.trim()) errors.name = "Food name is required.";
  const cal = parseFloat(form.calories);
  if (!form.calories || isNaN(cal) || cal <= 0) errors.calories = "Calories must be greater than zero.";
  for (const key of ["protein", "carbs", "fat"] as const) {
    const v = parseFloat(form[key]);
    if (isNaN(v) || v < 0) errors[key] = "Cannot be negative.";
  }
  return errors;
}

export function CustomFoodDialog({
  open,
  onOpenChange,
  editFood,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editFood?: CustomFood | null;
  onSaved?: (id: string) => void;
}) {
  const { saveCustomFood } = useStore();
  const [form, setForm] = useState<CustomFoodFormValues>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomFoodFormValues, string>>>({});

  useEffect(() => {
    if (open) {
      setForm(editFood ? foodToForm(editFood) : emptyForm);
      setErrors({});
    }
  }, [open, editFood]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      id: editFood?.id,
      name: form.name.trim(),
      serving: form.serving.trim() || "1 serving",
      calories: parseFloat(form.calories),
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fat: parseFloat(form.fat) || 0,
    };
    saveCustomFood(payload);
    onSaved?.(editFood?.id ?? "new");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{editFood ? "Edit Custom Food" : "Create Custom Food"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Food Name" id="cf-name" error={errors.name}>
            <Input
              id="cf-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Homemade Granola"
              aria-invalid={!!errors.name}
            />
          </Field>
          <Field label="Serving Size" id="cf-serving" error={errors.serving}>
            <Input
              id="cf-serving"
              value={form.serving}
              onChange={(e) => setForm((f) => ({ ...f, serving: e.target.value }))}
              placeholder="1 cup"
            />
          </Field>
          <Field label="Calories" id="cf-cal" error={errors.calories}>
            <Input
              id="cf-cal"
              type="number"
              min={0}
              step={1}
              value={form.calories}
              onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))}
              aria-invalid={!!errors.calories}
            />
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Protein (g)" id="cf-p" error={errors.protein}>
              <Input
                id="cf-p"
                type="number"
                min={0}
                step={0.1}
                value={form.protein}
                onChange={(e) => setForm((f) => ({ ...f, protein: e.target.value }))}
              />
            </Field>
            <Field label="Carbs (g)" id="cf-c" error={errors.carbs}>
              <Input
                id="cf-c"
                type="number"
                min={0}
                step={0.1}
                value={form.carbs}
                onChange={(e) => setForm((f) => ({ ...f, carbs: e.target.value }))}
              />
            </Field>
            <Field label="Fat (g)" id="cf-f" error={errors.fat}>
              <Input
                id="cf-f"
                type="number"
                min={0}
                step={0.1}
                value={form.fat}
                onChange={(e) => setForm((f) => ({ ...f, fat: e.target.value }))}
              />
            </Field>
          </div>
          <Button type="submit" className="w-full rounded-2xl gradient-primary">
            {editFood ? "Save Changes" : "Save Custom Food"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      {children}
      {error && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
