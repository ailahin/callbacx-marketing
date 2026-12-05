"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Select, Label } from "@/components/ui/Input";
import { ArrowLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createCampaign, type CreateCampaignInput } from "../action";

export default function CampaignCreatePage() {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const [formData, setFormData] = React.useState<Partial<CreateCampaignInput>>({
    title: "",
    description: "",
    brief: "",
    brand_id: undefined,
    category_id: undefined,
    budget_total: "",
    budget_currency: "USD",
    status: "draft",
    start_date: "",
    end_date: "",
    objective: "",
    compensation_model: "negotiable",
    payment_terms: "",
    visibility: "public",
    approval_required: true,
    tags: [],
    internal_notes: "",
    manager_id: undefined,
    priority: "medium",
    source: undefined,
    expected_revenue: "",
    probability: 50,
    next_action_date: "",
    next_action_notes: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === "checkbox" ? (e.target as HTMLInputElement).checked : 
                       value === "" ? undefined : value;
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload: CreateCampaignInput = {
        title: formData.title?.trim() || "",
        description: formData.description?.trim() || undefined,
        brief: formData.brief?.trim() || undefined,
        brand_id: formData.brand_id || undefined,
        category_id: formData.category_id || undefined,
        budget_total: formData.budget_total ? parseFloat(formData.budget_total) : 0,
        budget_currency: formData.budget_currency || "USD",
        status: (formData.status as "draft" | "active" | "completed") || "draft",
        start_date: formData.start_date ? new Date(formData.start_date).toISOString() : undefined,
        end_date: formData.end_date ? new Date(formData.end_date).toISOString() : undefined,
        objective: formData.objective?.trim() || undefined,
        compensation_model: formData.compensation_model as "negotiable" | "fixed_fee" | "performance_based" | "revenue_share" | "product_only" | "hybrid" || "negotiable",
        payment_terms: formData.payment_terms?.trim() || undefined,
        visibility: formData.visibility as "public" | "private" | "invite_only" || "public",
        approval_required: formData.approval_required ?? true,
        tags: formData.tags || [],
        internal_notes: formData.internal_notes?.trim() || undefined,
        manager_id: formData.manager_id || undefined,
        priority: formData.priority as "low" | "medium" | "high" | "urgent" || "medium",
        source: formData.source as "inbound" | "outbound" | "referral" | "renewal" | "upsell" | undefined,
        expected_revenue: formData.expected_revenue ? parseFloat(formData.expected_revenue) : undefined,
        probability: formData.probability || 50,
        next_action_date: formData.next_action_date ? new Date(formData.next_action_date).toISOString() : undefined,
        next_action_notes: formData.next_action_notes?.trim() || undefined,
      };

      const result = await createCampaign(payload);

      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/staff-portal/campaigns"), 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create campaign");
    } finally {
      setSaving(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-brand-600 mx-auto" />
          <p className="mt-4 text-text-secondary">Campaign created! Redirecting…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHero
        title="Create Campaign"
        description="Set up a new campaign with details, budget, and timeline."
        imagePosition="none"
      >
        <Button variant="outline" onClick={() => router.back()} className="shrink-0">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Campaigns
        </Button>
      </PageHero>

      {error && (
        <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
          <SectionTitle title="Basic Information" textAlign="left" />

          <div className="space-y-2">
            <Label htmlFor="title" required>Campaign Title</Label>
            <Input
              id="title"
              name="title"
              value={formData.title || ""}
              onChange={handleChange}
              required
              placeholder="e.g., Q4 Holiday Influencer Campaign"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description || ""}
              onChange={handleChange}
              placeholder="Brief overview of campaign goals and scope"
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="brief">Brief</Label>
            <Textarea
              id="brief"
              name="brief"
              value={formData.brief || ""}
              onChange={handleChange}
              placeholder="Detailed brief for creators"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="brand_id">Brand</Label>
              <Select
                id="brand_id"
                name="brand_id"
                value={formData.brand_id || ""}
                onChange={handleChange}
                placeholder="Select a brand (optional)"
                options={[]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category_id">Category</Label>
              <Select
                id="category_id"
                name="category_id"
                value={formData.category_id || ""}
                onChange={handleChange}
                placeholder="Select category (optional)"
                options={[]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                id="status"
                name="status"
                value={formData.status || "draft"}
                onChange={handleChange}
                options={[
                  { value: "draft", label: "Draft" },
                  { value: "active", label: "Active" },
                  { value: "completed", label: "Completed" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="visibility">Visibility</Label>
              <Select
                id="visibility"
                name="visibility"
                value={formData.visibility || "public"}
                onChange={handleChange}
                options={[
                  { value: "public", label: "Public" },
                  { value: "private", label: "Private" },
                  { value: "invite_only", label: "Invite Only" },
                ]}
              />
            </div>
          </div>

          <SectionTitle title="Budget & Compensation" textAlign="left" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="budget_total">Total Budget</Label>
              <Input
                id="budget_total"
                name="budget_total"
                type="number"
                step="0.01"
                min="0"
                value={formData.budget_total || ""}
                onChange={handleChange}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget_currency">Currency</Label>
              <Select
                id="budget_currency"
                name="budget_currency"
                value={formData.budget_currency || "USD"}
                onChange={handleChange}
                options={[
                  { value: "USD", label: "USD ($)" },
                  { value: "EUR", label: "EUR (€)" },
                  { value: "GBP", label: "GBP (£)" },
                  { value: "CAD", label: "CAD ($)" },
                  { value: "AUD", label: "AUD ($)" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="compensation_model">Compensation Model</Label>
              <Select
                id="compensation_model"
                name="compensation_model"
                value={formData.compensation_model || "negotiable"}
                onChange={handleChange}
                options={[
                  { value: "negotiable", label: "Negotiable" },
                  { value: "fixed_fee", label: "Fixed Fee" },
                  { value: "performance_based", label: "Performance Based" },
                  { value: "revenue_share", label: "Revenue Share" },
                  { value: "product_only", label: "Product Only" },
                  { value: "hybrid", label: "Hybrid" },
                ]}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment_terms">Payment Terms</Label>
            <Input
              id="payment_terms"
              name="payment_terms"
              value={formData.payment_terms || ""}
              onChange={handleChange}
              placeholder="e.g., Net 30, 50% upfront"
            />
          </div>

          <SectionTitle title="Pipeline & Sales" textAlign="left" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="source">Lead Source</Label>
              <Select
                id="source"
                name="source"
                value={formData.source || ""}
                onChange={handleChange}
                placeholder="Select source"
                options={[
                  { value: "inbound", label: "Inbound" },
                  { value: "outbound", label: "Outbound" },
                  { value: "referral", label: "Referral" },
                  { value: "renewal", label: "Renewal" },
                  { value: "upsell", label: "Upsell" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                id="priority"
                name="priority"
                value={formData.priority || "medium"}
                onChange={handleChange}
                options={[
                  { value: "low", label: "Low" },
                  { value: "medium", label: "Medium" },
                  { value: "high", label: "High" },
                  { value: "urgent", label: "Urgent" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="probability">Close Probability (%)</Label>
              <Input
                id="probability"
                name="probability"
                type="number"
                min="0"
                max="100"
                step="1"
                value={formData.probability || 50}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expected_revenue">Expected Revenue</Label>
              <Input
                id="expected_revenue"
                name="expected_revenue"
                type="number"
                step="0.01"
                min="0"
                value={formData.expected_revenue || ""}
                onChange={handleChange}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="manager_id">Assigned Manager</Label>
              <Select
                id="manager_id"
                name="manager_id"
                value={formData.manager_id || ""}
                onChange={handleChange}
                placeholder="Select manager (optional)"
                options={[]}
              />
            </div>
          </div>

          <SectionTitle title="Activity & Follow-up" textAlign="left" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="next_action_date">Next Action Date</Label>
              <Input
                id="next_action_date"
                name="next_action_date"
                type="date"
                value={formData.next_action_date ? formData.next_action_date.split("T")[0] : ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="next_action_notes">Next Action Notes</Label>
              <Input
                id="next_action_notes"
                name="next_action_notes"
                value={formData.next_action_notes || ""}
                onChange={handleChange}
                placeholder="e.g., Follow up with brand decision maker"
              />
            </div>
          </div>

          <SectionTitle title="Organization" textAlign="left" />

          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <div className="flex flex-wrap gap-2">
              {["enterprise", "seasonal", "new-client", "high-value", "strategic", "urgent"].map((tag) => (
                <label key={tag} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border-subtle bg-neutral-50 dark:bg-neutral-800/50 cursor-pointer hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors">
                  <input
                    type="checkbox"
                    name="tags"
                    value={tag}
                    checked={(formData.tags as string[] || []).includes(tag)}
                    onChange={(e) => {
                      const current = (formData.tags as string[] || []);
                      if (e.target.checked) {
                        setFormData({ ...formData, tags: [...current, tag] });
                      } else {
                        setFormData({ ...formData, tags: current.filter((t) => t !== tag) });
                      }
                    }}
                    className="h-4 w-4 text-brand-600 rounded border-border-default focus:ring-brand-500"
                  />
                  <span className="text-sm text-text-primary capitalize">{tag.replace("-", " ")}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-text-tertiary">Add custom tags via database later</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="internal_notes">Internal Notes</Label>
            <Textarea
              id="internal_notes"
              name="internal_notes"
              value={formData.internal_notes || ""}
              onChange={handleChange}
              placeholder="Internal notes for team (not visible to clients/creators)"
              rows={3}
            />
          </div>

          <SectionTitle title="Timeline" textAlign="left" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                name="start_date"
                type="date"
                value={formData.start_date ? formData.start_date.split("T")[0] : ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_date">End Date</Label>
              <Input
                id="end_date"
                name="end_date"
                type="date"
                value={formData.end_date ? formData.end_date.split("T")[0] : ""}
                onChange={handleChange}
              />
            </div>
          </div>

          <SectionTitle title="Advanced" textAlign="left" />

          <div className="space-y-2">
            <Label htmlFor="objective">Objective</Label>
            <Textarea
              id="objective"
              name="objective"
              value={formData.objective || ""}
              onChange={handleChange}
              placeholder="Campaign objective and success metrics"
              rows={3}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="approval_required"
              name="approval_required"
              type="checkbox"
              checked={formData.approval_required ?? true}
              onChange={handleChange}
              className="h-4 w-4 rounded border-border-default text-brand-600 focus:ring-brand-500"
            />
            <Label htmlFor="approval_required" className="cursor-pointer">
              Require approval for applications
            </Label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-subtle">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" /> Creating…
                </>
              ) : (
                "Create Campaign"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}