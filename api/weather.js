// Serverless function: the browser calls /api/weather, and only this code sees the API key.
export default {
  async fetch(request) {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      return Response.json({ message: 'Server is missing OPENWEATHER_API_KEY' }, { status: 500 });
    }

    const params = new URL(request.url).searchParams;
    const city = params.get('city');
    const type = params.get('type') || 'weather';

    if (!city) {
      return Response.json({ message: 'city is required' }, { status: 400 });
    }
    if (!['weather', 'forecast'].includes(type)) {
      return Response.json({ message: 'type must be weather or forecast' }, { status: 400 });
    }

    const url = `https://api.openweathermap.org/data/2.5/${type}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=imperial`;
    const response = await fetch(url);
    const data = await response.json();

    // Cache successful responses on Vercel for 10 minutes to save API calls.
    const headers = response.ok ? { 'Cache-Control': 's-maxage=600, stale-while-revalidate=300' } : {};
    return Response.json(data, { status: response.status, headers });
  },
};
