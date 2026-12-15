import { notFound } from "next/navigation";
import { getAuthToken } from "@/lib/auth";
import { backendApi } from "@/lib/api";
import {
  CityPageManager,
  type AdminCity,
  type PageConfigData,
} from "@/components/admin/city/CityPageManager";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage City Page | Zvisory Admin",
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminCityPageManagerPage({ params }: Props) {
  const { id } = await params;
  const token = await getAuthToken();

  if (!token) {
    notFound();
  }

  let cityData: AdminCity | null = null;
  let configData: PageConfigData | null = null;

  try {
    const [cityRes, configRes] = await Promise.all([
      backendApi.adminGetCityById(token, id),
      backendApi.adminGetCityPageConfig(token, id),
    ]);

    if (cityRes?.success && cityRes?.data) {
      cityData = cityRes.data as AdminCity;
    }
    if (configRes?.success && configRes?.data) {
      configData = configRes.data as PageConfigData;
    }
  } catch (err) {
    console.error("Failed to load city page configuration:", err);
  }

  const city = cityData || configData?.city;

  if (!city) {
    notFound();
  }

  return <CityPageManager city={city} initialData={configData} />;
}
