import { describe, expect, it } from "vitest";
import { getApprovalLabel, getPdfTotals } from "@/lib/pdf";
import { makeJob } from "../fixtures/jobs";

const items = [
  { id: "a", name: "Frenos", status: "Critical" as const, price: 250, approved: true },
  { id: "b", name: "Filtro", status: "Fail" as const, price: 200, approved: false },
];

describe("PDF totals", () => {
  it("charges only approved work after a partial approval", () => {
    const job = makeJob({ status: "Delivered", totalEstimate: 500, approvedAmount: 300, approvedAt: new Date(), inspectionItems: items });
    expect(getPdfTotals(job)).toEqual({ total: 300, laborCost: 50, partsCost: 250 });
  });

  it("keeps a fully declined order at zero", () => {
    const job = makeJob({ status: "Approved", totalEstimate: 200, approvedAmount: 0, approvedAt: new Date(), inspectionItems: [items[1]] });
    expect(getPdfTotals(job)).toEqual({ total: 0, laborCost: 0, partsCost: 0 });
  });

  it("never calls an undecided item authorized", () => {
    const job = makeJob({ status: "Approval", totalEstimate: 500, inspectionItems: items });
    expect(getPdfTotals(job).total).toBe(500);
    expect(getApprovalLabel(job, items[0])).toBe("Pendiente");
    expect(getApprovalLabel({ ...job, status: "Repair" }, items[0])).toBe("Autorizado");
    expect(getApprovalLabel({ ...job, status: "Repair" }, items[1])).toBe("Declinado");
  });
});
