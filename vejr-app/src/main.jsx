 // --- KONFIG ---
    const API_KEY = 'b62847c39de0cc0da5467cb573f09bfc';
    const BASE = 'https://api.openweathermap.org/data/2.5/weather';

    // --- ELEMENTER ---
    const cityInput = document.getElementById('cityInput');
    const searchBtn = document.getElementById('searchBtn');
    const geoBtn = document.getElementById('geoBtn');
    const refreshBtn = document.getElementById('refreshBtn');
    const unitToggle = document.getElementById('unitToggle');

    const locationEl = document.getElementById('location');
    const tempEl = document.getElementById('temp');
    const descEl = document.getElementById('desc');
    const iconWrap = document.getElementById('iconWrap');
    const feelsEl = document.getElementById('feels');
    const windEl = document.getElementById('wind');
    const humEl = document.getElementById('hum');
    const errorMsg = document.getElementById('errorMsg');

    let lastQuery = null; // husker sidste query for refresh

    function showError(msg){ errorMsg.textContent = msg; }
    function clearError(){ errorMsg.textContent = ''; }

    function buildUrlByCity(city){
      return `${BASE}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=da`;
    }
    function buildUrlByCoords(lat, lon){
      return `${BASE}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=da`;
    }

    async function fetchWeather(url){
      clearError();
      try{
        const res = await fetch(url);
        if(!res.ok){
          const data = await res.json().catch(()=>({}));
          throw new Error(data.message || 'Fejl ved hentning');
        }
        const data = await res.json();
        renderWeather(data);
        lastQuery = url;
      }catch(err){
        showError(err.message);
      }
    }

    function renderWeather(data){
      const name = data.name + (data.sys && data.sys.country ? ', ' + data.sys.country : '');
      const c = data.main.temp;
      const feels = data.main.feels_like;
      const desc = data.weather[0].description;
      const icon = data.weather[0].icon; // ex: 10d
      const wind = data.wind.speed; // m/s
      const hum = data.main.humidity;

      locationEl.textContent = name;
      descEl.textContent = desc;
      feelsEl.textContent = formatTemp(feels);
      windEl.textContent = formatWind(wind);
      humEl.textContent = hum + '%';

      renderTemp(c);
      renderIcon(icon, desc);
      setBackgroundByWeather(data.weather[0].main);
    }

    function renderTemp(celsius){
      if(unitToggle.checked){
        tempEl.textContent = toF(celsius) + ' °F';
      } else {
        tempEl.textContent = Math.round(celsius) + ' °C';
      }
    }
    function formatTemp(celsius){
      return unitToggle.checked ? toF(Math.round(celsius)) + ' °F' : Math.round(celsius) + ' °C';
    }
    function toF(c){ return Math.round((c * 9/5) + 32); }
    function formatWind(ms){
      // omregner m/s to km/h
      const kmh = Math.round(ms * 3.6);
      return kmh + ' km/t';
    }

    function renderIcon(iconCode, alt){
      iconWrap.innerHTML = '';
      const img = document.createElement('img');
      img.alt = alt;
      img.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
      img.width = 96; img.height = 96;
      iconWrap.appendChild(img);
    }

    function setBackgroundByWeather(main){
      const app = document.getElementById('app');
      let bg = 'linear-gradient(180deg,#f0f4f8,#dfe9f3)';
      if(/cloud/i.test(main)) bg = 'linear-gradient(180deg,#e6eef8,#cfdff2)';
      if(/rain|drizzle/i.test(main)) bg = 'linear-gradient(180deg,#d6e7f5,#9fbfe6)';
      if(/thunderstorm/i.test(main)) bg = 'linear-gradient(180deg,#4b6b8a,#22364a)';
      if(/snow/i.test(main)) bg = 'linear-gradient(180deg,#f7fbff,#e6f2fb)';
      app.style.background = bg;
    }

    // --- EVENTS ---
    searchBtn.addEventListener('click', ()=>{
      const city = cityInput.value.trim();
      if(!city){ showError('Skriv en by.'); return; }
      fetchWeather(buildUrlByCity(city));
    });

    cityInput.addEventListener('keyup', (e)=>{ if(e.key === 'Enter') searchBtn.click(); });

    geoBtn.addEventListener('click', ()=>{
      if(!navigator.geolocation){ showError('Geolocation understøttes ikke i din browser.'); return; }
      navigator.geolocation.getCurrentPosition(pos=>{
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        fetchWeather(buildUrlByCoords(lat, lon));
      }, err=>{
        showError('Kunne ikke hente position: ' + err.message);
      });
    });

    unitToggle.addEventListener('change', ()=>{
      if(!lastQuery) return;
      fetchWeather(lastQuery);
    });

    refreshBtn.addEventListener('click', ()=>{ if(lastQuery) fetchWeather(lastQuery); else showError('Intet at opdatere. Søg en by eller brug geolocation.'); });

    (function init(){
      cityInput.value = defaultCity;
      if(API_KEY && API_KEY !== 'REPLACE_WITH_YOUR_OPENWEATHERMAP_API_KEY'){
        fetchWeather(buildUrlByCity(defaultCity));
      } else {
        showError('Indsæt din OpenWeatherMap API-nøgle i koden for at hente live-data.');
      }
    })();