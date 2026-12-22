// Live data source: Open-Meteo (free, no API key). The weather changes how the game plays.
const Weather = {
  data: { temp: -2, wind: 3, cloud: 60, precip: 0, live: false },
  load() {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=61.06&longitude=28.19' +
      '&current=temperature_2m,wind_speed_10m,cloud_cover,precipitation&wind_speed_unit=ms';
    const timeout = new Promise(res => setTimeout(() => res(null), 4000));
    const request = fetch(url).then(r => r.json()).then(j => j.current).catch(() => null);
    return Promise.race([request, timeout]).then(c => {
      if (c && typeof c.temperature_2m === 'number') {
        this.data = { temp: c.temperature_2m, wind: c.wind_speed_10m, cloud: c.cloud_cover,
                      precip: c.precipitation, live: true };
      }
      return this.data;
    });
  },
  text() {
    const d = this.data;
    return (d.live ? 'Live weather: ' : 'Offline weather: ') +
      Math.round(d.temp) + '°C · wind ' + Math.round(d.wind) + ' m/s · clouds ' + Math.round(d.cloud) + '%';
  }
};
