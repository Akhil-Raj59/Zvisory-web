import { env } from "./env";
import type { SearchSuggestResponse } from "@/models/search";

export interface UserAvatar {
  public_id: string;
  secure_url: string;
}

export type UserRole = "USER" | "ADMIN" | "CUSTOMER";

export interface User {
  _id: string;
  fullName: string;
  email: string;
  role: UserRole | string;
  avatar?: UserAvatar;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message?: string;
  token?: string;
  user?: User;
  data?: T;
  [key: string]: unknown;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  stack?: string;
  error?: string;
}

export interface PingResponse {
  status: string;
  message: string;
}

export class ApiError extends Error {
  public statusCode: number;
  public details?: ApiErrorResponse;

  constructor(message: string, statusCode: number = 500, details?: ApiErrorResponse) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string;
}

/**
 * Low-level typed fetch wrapper for backend Express calls.
 * All calls are made server-side by Next.js route handlers or Server Components.
 */
async function apiFetch<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, token, headers: customHeaders, ...restOptions } = options;

  // This helper also runs in the browser (city dropdown, project lists).
  // In the browser use the public URL; on the server keep EXPRESS_API_URL.
  const baseUrl =
    typeof window !== "undefined" ? env.NEXT_PUBLIC_EXPRESS_API_URL : env.EXPRESS_API_URL;
  const url = `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const headers = new Headers(customHeaders);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (body !== undefined && !(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...restOptions,
      headers,
      body: body instanceof FormData ? body : (body !== undefined ? JSON.stringify(body) : undefined),
      cache: "no-store",
    });
  } catch (err: unknown) {
    // Keep aborted requests as AbortError so callers can ignore them.
    if (err instanceof Error && err.name === "AbortError") {
      throw err;
    }
    const message = err instanceof Error ? err.message : "Failed to connect to backend service";
    throw new ApiError(`Network error: ${message}`, 503);
  }

  let responseData: unknown = null;
  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    try {
      responseData = await response.json();
    } catch {
      responseData = null;
    }
  } else {
    responseData = await response.text();
  }

  if (!response.ok) {
    let errorMessage = "An error occurred while communicating with the server";

    if (responseData && typeof responseData === "object") {
      const errObj = responseData as ApiErrorResponse;
      errorMessage = errObj.message || errObj.error || errorMessage;
    } else if (typeof responseData === "string" && responseData) {
      errorMessage = responseData;
    }

    throw new ApiError(
      errorMessage,
      response.status,
      responseData && typeof responseData === "object" ? (responseData as ApiErrorResponse) : undefined
    );
  }

  return responseData as T;
}

/**
 * Backend API Client
 * Supports all Auth, User, Public Project, and Admin Project Management endpoints.
 */
export const backendApi = {
  /**
   * Health check / ping
   */
  async ping(): Promise<PingResponse> {
    return apiFetch<PingResponse>("/ping", { method: "GET" });
  },

  /**
   * Health check with latency measurement
   */
  async pingWithTiming(): Promise<{ response?: PingResponse; latencyMs: number; error?: string }> {
    const start = performance.now();
    try {
      const response = await this.ping();
      return { response, latencyMs: Math.round(performance.now() - start) };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to ping backend";
      return { latencyMs: Math.round(performance.now() - start), error: message };
    }
  },

  /**
   * Register a new user account.
   */
  async register(payload: { fullName: string; email: string; password: string }): Promise<ApiSuccessResponse> {
    return apiFetch<ApiSuccessResponse>("/api/v1/user/register", {
      method: "POST",
      body: payload,
    });
  },

  /**
   * Authenticate user with email and password
   */
  async login(credentials: { email: string; password: string }): Promise<ApiSuccessResponse & { token: string; user: User }> {
    return apiFetch<ApiSuccessResponse & { token: string; user: User }>("/api/v1/user/login", {
      method: "POST",
      body: credentials,
    });
  },

  /**
   * Get currently authenticated user profile
   */
  async getMe(token: string): Promise<ApiSuccessResponse & { user: User }> {
    return apiFetch<ApiSuccessResponse & { user: User }>("/api/v1/user/me", {
      method: "GET",
      token,
    });
  },

  /**
   * Verify email with OTP
   */
  async verifyEmail(payload: { email: string; otp: string }): Promise<ApiSuccessResponse & { token?: string; user?: User }> {
    return apiFetch<ApiSuccessResponse & { token?: string; user?: User }>("/api/v1/user/verify-email", {
      method: "POST",
      body: payload,
    });
  },

  /**
   * Resend email verification OTP
   */
  async resendVerificationOtp(payload: { email: string }): Promise<ApiSuccessResponse> {
    return apiFetch<ApiSuccessResponse>("/api/v1/user/resend-verification-otp", {
      method: "POST",
      body: payload,
    });
  },

  /**
   * Request password reset link
   */
  async forgotPassword(payload: { email: string }): Promise<ApiSuccessResponse> {
    return apiFetch<ApiSuccessResponse>("/api/v1/user/forget-password", {
      method: "POST",
      body: payload,
    });
  },

  /**
   * Reset password with reset token
   */
  async resetPassword(resetToken: string, payload: { password: string }): Promise<ApiSuccessResponse> {
    return apiFetch<ApiSuccessResponse>(`/api/v1/user/reset-password/${encodeURIComponent(resetToken)}`, {
      method: "POST",
      body: payload,
    });
  },

  /**
   * Logout user (stateless on backend — JWT-based)
   */
  async logout(): Promise<ApiSuccessResponse> {
    return apiFetch<ApiSuccessResponse>("/api/v1/user/logout", {
      method: "GET",
    });
  },

  /**
   * Change password for authenticated user
   */
  async changePassword(token: string, payload: { oldPassword: string; newPassword: string }): Promise<ApiSuccessResponse> {
    return apiFetch<ApiSuccessResponse>("/api/v1/user/change-password", {
      method: "POST",
      token,
      body: payload,
    });
  },

  // -------------------------------------------------------------
  // PUBLIC PROJECT ENDPOINTS
  // -------------------------------------------------------------

  async getProjects(
    params: Record<string, string | number | boolean | undefined> = {},
    options: { signal?: AbortSignal } = {}
  ) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "All") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/projects${qs ? `?${qs}` : ""}`, {
      method: "GET",
      signal: options.signal,
    });
  },

  async getSearchSuggestions(
    params: { q: string; city?: string; limit?: number },
    options: { signal?: AbortSignal } = {}
  ): Promise<SearchSuggestResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("q", params.q);
    if (params.city) searchParams.set("city", params.city);
    if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
    return apiFetch<SearchSuggestResponse>(`/api/v1/search/suggest?${searchParams.toString()}`, {
      method: "GET",
      signal: options.signal,
    });
  },

  async getProjectFilters() {
    return apiFetch<any>("/api/v1/projects/filters", { method: "GET" });
  },

  async getProjectBySlug(slug: string) {
    return apiFetch<any>(`/api/v1/projects/slug/${encodeURIComponent(slug)}`, { method: "GET" });
  },

  async getFeaturedProjects(limit = 6) {
    return apiFetch<any>(`/api/v1/projects/featured?limit=${limit}`, { method: "GET" });
  },

  async getSimilarProjects(id: string, limit = 3) {
    return apiFetch<any>(`/api/v1/projects/${encodeURIComponent(id)}/similar?limit=${limit}`, { method: "GET" });
  },

  async getCities() {
    return apiFetch<any>("/api/v1/projects/cities", { method: "GET" });
  },

  // -------------------------------------------------------------
  // PUBLIC LOCALITY ENDPOINTS
  // -------------------------------------------------------------

  async getPublicLocalities(params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") searchParams.append(k, String(v));
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/localities${qs ? `?${qs}` : ""}`, { method: "GET" });
  },

  // -------------------------------------------------------------
  // ADMIN LOCALITY MANAGEMENT ENDPOINTS (PROTECTED)
  // -------------------------------------------------------------

  async adminGetLocalities(token: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") searchParams.append(k, String(v));
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/admin/localities${qs ? `?${qs}` : ""}`, { method: "GET", token });
  },

  async adminCreateLocality(token: string, payload: any) {
    return apiFetch<any>("/api/v1/admin/localities", { method: "POST", token, body: payload });
  },

  async adminUpdateLocality(token: string, id: string, payload: any) {
    return apiFetch<any>(`/api/v1/admin/localities/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: payload,
    });
  },

  async adminDeleteLocality(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/localities/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
  },

  // -------------------------------------------------------------
  // ADMIN PROJECT MANAGEMENT ENDPOINTS (PROTECTED)
  // -------------------------------------------------------------

  async adminGetProjects(token: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "All") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/admin/projects${qs ? `?${qs}` : ""}`, {
      method: "GET",
      token,
    });
  },

  async adminGetProjectById(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/projects/${encodeURIComponent(id)}`, {
      method: "GET",
      token,
    });
  },

  async adminCreateProject(token: string, payload: any) {
    return apiFetch<any>("/api/v1/admin/projects", {
      method: "POST",
      token,
      body: payload,
    });
  },

  async adminUpdateProject(token: string, id: string, payload: any) {
    return apiFetch<any>(`/api/v1/admin/projects/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: payload,
    });
  },

  async adminUpdateStatus(token: string, id: string, status: "draft" | "published" | "archived") {
    return apiFetch<any>(`/api/v1/admin/projects/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      token,
      body: { status },
    });
  },

  async adminDeleteProject(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/projects/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
  },

  async adminGetReferenceData(token: string) {
    return apiFetch<any>("/api/v1/admin/reference-data", {
      method: "GET",
      token,
    });
  },

  async adminUploadMedia(token: string, formData: FormData) {
    return apiFetch<any>("/api/v1/admin/media/upload", {
      method: "POST",
      token,
      body: formData,
    });
  },

  // -------------------------------------------------------------
  // ADMIN BANK ENDPOINTS
  // -------------------------------------------------------------

  async adminGetBanks(token: string) {
    return apiFetch<any>("/api/v1/admin/banks", { method: "GET", token });
  },

  async adminCreateBank(token: string, payload: any) {
    return apiFetch<any>("/api/v1/admin/banks", {
      method: "POST",
      token,
      body: payload,
    });
  },

  async adminUpdateBank(token: string, id: string, payload: any) {
    return apiFetch<any>(`/api/v1/admin/banks/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: payload,
    });
  },

  async adminUpdateBankStatus(token: string, id: string, isActive: boolean) {
    return apiFetch<any>(`/api/v1/admin/banks/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      token,
      body: { isActive },
    });
  },

  async adminReorderBanks(token: string, ids: string[]) {
    return apiFetch<any>("/api/v1/admin/banks/reorder", {
      method: "PUT",
      token,
      body: { ids },
    });
  },

  async adminDeleteBank(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/banks/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
  },

  async adminUploadBankLogo(token: string, formData: FormData) {
    return apiFetch<any>("/api/v1/admin/banks/upload-logo", {
      method: "POST",
      token,
      body: formData,
    });
  },

  async adminValidateMediaUrl(token: string, url: string) {
    return apiFetch<any>("/api/v1/admin/media/validate-url", {
      method: "POST",
      token,
      body: { url },
    });
  },

  async adminSeedExcelProjects(token: string) {
    return apiFetch<any>("/api/v1/admin/projects/bulk-seed", {
      method: "POST",
      token,
    });
  },

  async adminGetStats(token: string) {
    return apiFetch<any>("/api/v1/admin/stats", {
      method: "GET",
      token,
    });
  },

  // -------------------------------------------------------------
  // PUBLIC BANK ENDPOINTS
  // -------------------------------------------------------------

  async getPublicBanks() {
    return apiFetch<any>("/api/v1/banks", { method: "GET" });
  },

  // -------------------------------------------------------------
  // PUBLIC CITY ENDPOINTS
  // -------------------------------------------------------------

  async getPublicCities(params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/cities${qs ? `?${qs}` : ""}`, { method: "GET" });
  },

  async getCityBySlug(slug: string) {
    return apiFetch<any>(`/api/v1/cities/${encodeURIComponent(slug)}`, { method: "GET" });
  },

  async getCityOverview(slug: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/cities/${encodeURIComponent(slug)}/overview${qs ? `?${qs}` : ""}`, {
      method: "GET",
    });
  },

  async getCityProjects(slug: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "All") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/cities/${encodeURIComponent(slug)}/projects${qs ? `?${qs}` : ""}`, {
      method: "GET",
    });
  },

  // -------------------------------------------------------------
  // PUBLIC DEVELOPER ENDPOINTS
  // -------------------------------------------------------------

  async getPublicDevelopers(params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/developers${qs ? `?${qs}` : ""}`, { method: "GET" });
  },

  async getDeveloperBySlug(slug: string) {
    return apiFetch<any>(`/api/v1/developers/${encodeURIComponent(slug)}`, { method: "GET" });
  },

  async getDeveloperProjects(slug: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "All") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/developers/${encodeURIComponent(slug)}/projects${qs ? `?${qs}` : ""}`, {
      method: "GET",
    });
  },

  // -------------------------------------------------------------
  // ADMIN CITY MANAGEMENT ENDPOINTS (PROTECTED)
  // -------------------------------------------------------------

  async adminGetCities(token: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/admin/cities${qs ? `?${qs}` : ""}`, {
      method: "GET",
      token,
    });
  },

  async adminGetCityById(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}`, {
      method: "GET",
      token,
    });
  },

  async adminGetCityProjects(token: string, id: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}/projects${qs ? `?${qs}` : ""}`, {
      method: "GET",
      token,
    });
  },

  async adminCreateCity(token: string, payload: any) {
    return apiFetch<any>("/api/v1/admin/cities", {
      method: "POST",
      token,
      body: payload,
    });
  },

  async adminUpdateCity(token: string, id: string, payload: any) {
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: payload,
    });
  },

  async adminUpdateCityStatus(token: string, id: string, status: "draft" | "published" | "archived") {
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      token,
      body: { status },
    });
  },

  async adminTransferCityProjects(token: string, id: string, targetCityId: string) {
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}/transfer`, {
      method: "POST",
      token,
      body: { targetCityId },
    });
  },

  async adminDeleteCity(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
  },

  async adminGetCityPageConfig(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}/page-config`, {
      method: "GET",
      token,
    });
  },

  async adminUpdateCityPageConfig(token: string, id: string, payload: any) {
    return apiFetch<any>(`/api/v1/admin/cities/${encodeURIComponent(id)}/page-config`, {
      method: "PUT",
      token,
      body: payload,
    });
  },

  // -------------------------------------------------------------
  // ADMIN DEVELOPER MANAGEMENT ENDPOINTS (PROTECTED)
  // -------------------------------------------------------------

  async adminGetDevelopers(token: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/admin/developers${qs ? `?${qs}` : ""}`, {
      method: "GET",
      token,
    });
  },

  async adminGetDeveloperById(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/developers/${encodeURIComponent(id)}`, {
      method: "GET",
      token,
    });
  },

  async adminGetDeveloperProjects(token: string, id: string, params: Record<string, string | number | boolean | undefined> = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        searchParams.append(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return apiFetch<any>(`/api/v1/admin/developers/${encodeURIComponent(id)}/projects${qs ? `?${qs}` : ""}`, {
      method: "GET",
      token,
    });
  },

  async adminCreateDeveloper(token: string, payload: any) {
    return apiFetch<any>("/api/v1/admin/developers", {
      method: "POST",
      token,
      body: payload,
    });
  },

  async adminUpdateDeveloper(token: string, id: string, payload: any) {
    return apiFetch<any>(`/api/v1/admin/developers/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: payload,
    });
  },

  async adminUpdateDeveloperStatus(token: string, id: string, status: "draft" | "published" | "archived") {
    return apiFetch<any>(`/api/v1/admin/developers/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      token,
      body: { status },
    });
  },

  async adminUpdateDeveloperFeatured(token: string, id: string, isFeatured: boolean) {
    return apiFetch<any>(`/api/v1/admin/developers/${encodeURIComponent(id)}/featured`, {
      method: "PATCH",
      token,
      body: { isFeatured },
    });
  },

  async adminReorderFeaturedDevelopers(token: string, ids: string[]) {
    return apiFetch<any>("/api/v1/admin/developers/reorder-featured", {
      method: "PUT",
      token,
      body: { ids },
    });
  },

  async adminTransferDeveloperProjects(token: string, id: string, targetDeveloperId: string) {
    return apiFetch<any>(`/api/v1/admin/developers/${encodeURIComponent(id)}/transfer`, {
      method: "POST",
      token,
      body: { targetDeveloperId },
    });
  },

  async adminDeleteDeveloper(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/developers/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
  },

  // -------------------------------------------------------------
  // ADMIN EXCEL BULK IMPORT ENDPOINTS (PROTECTED)
  // -------------------------------------------------------------

  async adminDownloadImportTemplate(token: string) {
    return apiFetch<any>("/api/v1/admin/projects/import/template", {
      method: "GET",
      token,
    });
  },

  async adminBulkImportProjects(token: string, formData: FormData) {
    return apiFetch<any>("/api/v1/admin/projects/import", {
      method: "POST",
      token,
      body: formData,
    });
  },

  // -------------------------------------------------------------
  // LEAD MANAGEMENT ENDPOINTS (PUBLIC & ADMIN)
  // -------------------------------------------------------------

  async createLead(payload: Record<string, unknown>) {
    return apiFetch<any>("/api/v1/leads", {
      method: "POST",
      body: payload,
    });
  },

  async adminGetLeads(token: string, params: Record<string, string | number | undefined> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        query.set(key, String(value));
      }
    });
    const queryString = query.toString();
    const endpoint = queryString ? `/api/v1/admin/leads?${queryString}` : "/api/v1/admin/leads";
    return apiFetch<any>(endpoint, {
      method: "GET",
      token,
    });
  },

  async adminGetLeadStats(token: string) {
    return apiFetch<any>("/api/v1/admin/leads/stats", {
      method: "GET",
      token,
    });
  },

  async adminGetLeadById(token: string, id: string) {
    return apiFetch<any>(`/api/v1/admin/leads/${encodeURIComponent(id)}`, {
      method: "GET",
      token,
    });
  },

  async adminUpdateLeadStatus(token: string, id: string, status: string, notes?: string) {
    return apiFetch<any>(`/api/v1/admin/leads/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      token,
      body: { status, notes },
    });
  },

  async adminRetryLeadJob(token: string, id: string, jobId: string) {
    return apiFetch<any>(
      `/api/v1/admin/leads/${encodeURIComponent(id)}/retry-job/${encodeURIComponent(jobId)}`,
      {
        method: "POST",
        token,
      }
    );
  },
};
