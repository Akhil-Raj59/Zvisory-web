import { backendApi } from "@/lib/api";
import type { HomeLoanBank } from "@/components/home-loan/homeLoanData";

export const bankService = {
  /**
   * Public: active banks sorted by `order`.
   * Returns an empty list on error so the page can show the fallback tiles.
   */
  async getActiveBanks(): Promise<HomeLoanBank[]> {
    try {
      const res = await backendApi.getPublicBanks();
      if (res?.success && Array.isArray(res.data)) {
        return res.data.map((bank: any) => ({
          id: String(bank._id || bank.id || bank.name),
          name: bank.name || "",
          logoUrl: bank.logoUrl || null,
        }));
      }
    } catch (err) {
      console.warn(
        "[home-loan] bankService.getActiveBanks failed:",
        err instanceof Error ? err.message : err
      );
    }
    return [];
  },
};
