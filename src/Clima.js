import { useState } from "react";

function Clima() {
  const [ciudad, setCiudad] = useState("");
  const [clima, setClima] = useState(null);
  const [error, setError] = useState("");
  const [sugerencias, setSugerencias] = useState([]);

  async function buscarSugerencias(texto) {
    setCiudad(texto);

    if (texto.length < 2) {
      setSugerencias([]);
      return;
    }

    try {
      const respuesta = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${texto}&count=5&language=es&format=json`
      );

      const datos = await respuesta.json();
      setSugerencias(datos.results || []);
    } catch (error) {
      console.error(error);
    }
  }

  async function buscarClima(nombreCiudad = ciudad) {
    setError("");
    setClima(null);
    setSugerencias([]);

    try {
      const geo = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${nombreCiudad}&count=1&language=es&format=json`
      );

      const geoData = await geo.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("Ciudad no encontrada");
        return;
      }

      const lugar = geoData.results[0];

      const climaRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lugar.latitude}&longitude=${lugar.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`
      );

      const climaData = await climaRes.json();

      const horaLocal = new Date().toLocaleTimeString("es-AR", {
        timeZone: climaData.timezone,
        hour: "2-digit",
        minute: "2-digit",
      });

      setClima({
        ciudad: lugar.name,
        pais: lugar.country,
        temperatura: climaData.current.temperature_2m,
        humedad: climaData.current.relative_humidity_2m,
        viento: climaData.current.wind_speed_10m,
        hora: horaLocal,
      });
    } catch (error) {
      console.error(error);
      setError("Ocurrió un error.");
    }
  }

  function obtenerIcono(temp) {
    if (temp >= 30) return "🥵";
    if (temp >= 22) return "☀️";
    if (temp >= 15) return "⛅";
    if (temp >= 8) return "☁️";
    return "❄️";
  }

  return (
    <div className="contenedor">

      <div className="buscador">
        <input
          type="text"
          placeholder="Buscar ciudad..."
          value={ciudad}
          onChange={(e) => buscarSugerencias(e.target.value)}
        />

        <button onClick={() => buscarClima()}>
          🔍 Buscar
        </button>
      </div>

      {sugerencias.length > 0 && (
        <div className="sugerencias">
          {sugerencias.map((lugar) => (
            <div
              key={`${lugar.name}-${lugar.latitude}-${lugar.longitude}`}
              className="sugerencia"
              onClick={() => {
                setCiudad(lugar.name);
                buscarClima(lugar.name);
              }}
            >
              📍 {lugar.name}, {lugar.country}
            </div>
          ))}
        </div>
      )}

      {error && <p>{error}</p>}

      {clima && (
        <div className="resultado">

          <div className="icono">
            {obtenerIcono(clima.temperatura)}
          </div>

          <h2>📍 {clima.ciudad}</h2>
          <h3>{clima.pais}</h3>

          <h1>{clima.temperatura}°C</h1>

          <div className="info">

            <div className="dato">
              <h4>💧</h4>
              <span>Humedad</span>
              <strong>{clima.humedad}%</strong>
            </div>

            <div className="dato">
              <h4>🌬️</h4>
              <span>Viento</span>
              <strong>{clima.viento} km/h</strong>
            </div>

            <div className="dato">
              <h4>🕒</h4>
              <span>Hora</span>
              <strong>{clima.hora}</strong>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Clima;