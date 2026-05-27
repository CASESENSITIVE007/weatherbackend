interface WeatherInfo {
  description: string;
  emoji: string;
}

const WMO_CODES: Record<number, WeatherInfo> = {
  0: { description: "Clear sky", emoji: "☀️" },
  1: { description: "Mainly clear", emoji: "🌤️" },
  2: { description: "Partly cloudy", emoji: "⛅" },
  3: { description: "Overcast", emoji: "☁️" },
  45: { description: "Foggy", emoji: "🌫️" },
  48: { description: "Icy fog", emoji: "🌫️" },
  51: { description: "Light drizzle", emoji: "🌦️" },
  53: { description: "Moderate drizzle", emoji: "🌦️" },
  55: { description: "Dense drizzle", emoji: "🌧️" },
  56: { description: "Freezing drizzle", emoji: "🌧️" },
  57: { description: "Heavy freezing drizzle", emoji: "🌧️" },
  61: { description: "Slight rain", emoji: "🌧️" },
  63: { description: "Moderate rain", emoji: "🌧️" },
  65: { description: "Heavy rain", emoji: "🌧️" },
  66: { description: "Freezing rain", emoji: "🌨️" },
  67: { description: "Heavy freezing rain", emoji: "🌨️" },
  71: { description: "Slight snowfall", emoji: "🌨️" },
  73: { description: "Moderate snowfall", emoji: "❄️" },
  75: { description: "Heavy snowfall", emoji: "❄️" },
  77: { description: "Snow grains", emoji: "❄️" },
  80: { description: "Slight showers", emoji: "🌦️" },
  81: { description: "Moderate showers", emoji: "🌧️" },
  82: { description: "Violent showers", emoji: "⛈️" },
  85: { description: "Slight snow showers", emoji: "🌨️" },
  86: { description: "Heavy snow showers", emoji: "🌨️" },
  95: { description: "Thunderstorm", emoji: "⛈️" },
  96: { description: "Thunderstorm with hail", emoji: "⛈️" },
  99: { description: "Thunderstorm with heavy hail", emoji: "⛈️" },
};

export function getWeatherInfo(code: number): WeatherInfo {
  return WMO_CODES[code] ?? { description: "Unknown conditions", emoji: "🌡️" };
}

export function getWeatherDescription(code: number): string {
  return getWeatherInfo(code).description;
}

export function getWeatherEmoji(code: number): string {
  return getWeatherInfo(code).emoji;
}
