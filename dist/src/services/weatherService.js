import axios from "axios";
import { getWeatherDescription, getWeatherEmoji } from "../utils/weatherCodes.js";
const OPEN_METEO_BASE = "https://api.open-meteo.com/v1";
const OPEN_METEO_ARCHIVE = "https://archive-api.open-meteo.com/v1";
const CURRENT_PARAMS = [
    "temperature_2m",
    "relative_humidity_2m",
    "apparent_temperature",
    "weather_code",
    "wind_speed_10m",
    "wind_direction_10m",
    "precipitation",
    "is_day",
    "pressure_msl",
    "visibility",
    "uv_index",
].join(",");
const DAILY_PARAMS = [
    "weather_code",
    "temperature_2m_max",
    "temperature_2m_min",
    "precipitation_sum",
    "wind_speed_10m_max",
    "sunrise",
    "sunset",
].join(",");
export async function getCurrentAndForecast(latitude, longitude) {
    const { data } = await axios.get(`${OPEN_METEO_BASE}/forecast`, {
        params: {
            latitude,
            longitude,
            current: CURRENT_PARAMS,
            daily: DAILY_PARAMS,
            timezone: "auto",
            forecast_days: 7,
        },
    });
    const c = data.current;
    return {
        current: {
            temperature: c.temperature_2m,
            feelsLike: c.apparent_temperature,
            humidity: c.relative_humidity_2m,
            windSpeed: c.wind_speed_10m,
            windDirection: c.wind_direction_10m,
            weatherCode: c.weather_code,
            weatherDescription: getWeatherDescription(c.weather_code),
            weatherEmoji: getWeatherEmoji(c.weather_code),
            precipitation: c.precipitation,
            isDay: c.is_day === 1,
            pressure: c.pressure_msl,
            visibility: c.visibility,
            uvIndex: c.uv_index,
            units: {
                temperature: data.current_units?.temperature_2m ?? "°C",
                windSpeed: data.current_units?.wind_speed_10m ?? "km/h",
            },
        },
        forecast: data.daily.time.map((date, i) => ({
            date,
            tempMax: data.daily.temperature_2m_max[i],
            tempMin: data.daily.temperature_2m_min[i],
            weatherCode: data.daily.weather_code[i],
            weatherDescription: getWeatherDescription(data.daily.weather_code[i]),
            weatherEmoji: getWeatherEmoji(data.daily.weather_code[i]),
            precipitationSum: data.daily.precipitation_sum[i],
            windSpeedMax: data.daily.wind_speed_10m_max[i],
            sunrise: data.daily.sunrise[i],
            sunset: data.daily.sunset[i],
        })),
        timezone: data.timezone,
    };
}
export async function getHistoricalWeather(latitude, longitude, startDate, endDate) {
    const { data } = await axios.get(`${OPEN_METEO_ARCHIVE}/archive`, {
        params: {
            latitude,
            longitude,
            start_date: startDate,
            end_date: endDate,
            daily: [
                "weather_code",
                "temperature_2m_max",
                "temperature_2m_min",
                "precipitation_sum",
                "wind_speed_10m_max",
            ].join(","),
            timezone: "auto",
        },
    });
    return {
        days: data.daily.time.map((date, i) => ({
            date,
            tempMax: data.daily.temperature_2m_max[i],
            tempMin: data.daily.temperature_2m_min[i],
            weatherCode: data.daily.weather_code[i],
            weatherDescription: getWeatherDescription(data.daily.weather_code[i]),
            weatherEmoji: getWeatherEmoji(data.daily.weather_code[i]),
            precipitationSum: data.daily.precipitation_sum[i],
            windSpeedMax: data.daily.wind_speed_10m_max[i],
        })),
        timezone: data.timezone,
    };
}
//# sourceMappingURL=weatherService.js.map