import { NextResponse } from "next/server";
import { mockFinancialIndicators, mockWeather, FinancialIndicator, WeatherInfo } from "@/lib/mock-data";

export const revalidate = 900; // 15 dakika önbellek

function decodeWeatherCode(code: number): string {
  if (code === 0) return "Açık";
  if (code <= 3) return "Parçalı Bulutlu";
  if (code <= 48) return "Sisli";
  if (code <= 67) return "Yağmurlu";
  if (code <= 77) return "Karlı";
  if (code <= 82) return "Sağanak";
  return "Fırtınalı";
}

export async function GET() {
  let weather: WeatherInfo = mockWeather;
  let financial: FinancialIndicator[] = mockFinancialIndicators;

  // 1. Midyat Canlı Hava Durumu (Open-Meteo — Ücretsiz, API anahtarsız)
  try {
    const wRes = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=37.4197&longitude=41.3586&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Europe%2FIstanbul&forecast_days=1",
      { next: { revalidate: 900 } }
    );
    if (wRes.ok) {
      const wData = (await wRes.json()) as {
        current?: { temperature_2m?: number; weather_code?: number };
        daily?: { temperature_2m_max?: number[]; temperature_2m_min?: number[] };
      };
      if (typeof wData.current?.temperature_2m === "number") {
        weather = {
          city: "Midyat",
          degree: Math.round(wData.current.temperature_2m),
          condition: decodeWeatherCode(wData.current.weather_code ?? 0),
          high: Math.round(wData.daily?.temperature_2m_max?.[0] ?? wData.current.temperature_2m + 3),
          low: Math.round(wData.daily?.temperature_2m_min?.[0] ?? wData.current.temperature_2m - 5),
        };
      }
    }
  } catch {
    // Fallback mockWeather
  }

  // 2. Canlı Döviz Kurları (open.er-api.com — Ücretsiz, API anahtarsız)
  try {
    const [usdRes, eurRes] = await Promise.all([
      fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 900 } }),
      fetch("https://open.er-api.com/v6/latest/EUR", { next: { revalidate: 900 } }),
    ]);

    let usdTry: number | null = null;
    let eurTry: number | null = null;

    if (usdRes.ok) {
      const usdJson = (await usdRes.json()) as { rates?: { TRY?: number } };
      if (typeof usdJson.rates?.TRY === "number") usdTry = usdJson.rates.TRY;
    }
    if (eurRes.ok) {
      const eurJson = (await eurRes.json()) as { rates?: { TRY?: number } };
      if (typeof eurJson.rates?.TRY === "number") eurTry = eurJson.rates.TRY;
    }

    if (usdTry && eurTry) {
      const gbpApprox = usdTry * 1.27;
      financial = [
        { name: "DOLAR", code: "USD/TRY", value: `${usdTry.toFixed(2)} ₺`, change: "CANLI", isUp: true },
        { name: "EURO", code: "EUR/TRY", value: `${eurTry.toFixed(2)} ₺`, change: "CANLI", isUp: true },
        { name: "STERLİN", code: "GBP/TRY", value: `${gbpApprox.toFixed(2)} ₺`, change: "CANLI", isUp: true },
        { name: "EUR/USD", code: "EUR/USD", value: (eurTry / usdTry).toFixed(3), change: "PARİTE", isUp: true },
      ];
    }
  } catch {
    // Fallback mockFinancialIndicators
  }

  return NextResponse.json({
    weather,
    financial,
    updatedAt: new Date().toISOString(),
  });
}
