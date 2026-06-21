import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getGasStations, getGasStationsFromDB, addFavorite } from "../../api";

const FALLBACK_LOCATION = { lat: 30.0444, lng: 31.2357 };
const FALLBACK_STATIONS = [
  {
    id: "demo-1",
    name: "Default Gas Station",
    address: "1 Main Street",
    rating: 4,
    image: "https://via.placeholder.com/100",
  },
];

const GasStations = () => {
  const [stations, setStations] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [favoriteLoading, setFavoriteLoading] = useState(null);
  const navigate = useNavigate();

  const fetchStations = async (lat, lng) => {
    try {
      // 1. Try to fetch from local database first
      const dbRes = await getGasStationsFromDB();
      let combinedStations = dbRes.data;

      // 2. Try to fetch from external API (live data)
      try {
        const liveRes = await getGasStations(lat, lng);
        if (liveRes.status === 200 && Array.isArray(liveRes.data)) {
          combinedStations = [...combinedStations, ...liveRes.data];
        }
      } catch (liveErr) {
        console.warn("External Gas Station API failed, using DB only", liveErr);
      }

      if (combinedStations.length > 0) {
        setStations(combinedStations);
        setError("");
      } else {
        setStations(FALLBACK_STATIONS);
        setError("No nearby stations found; showing fallback data.");
      }
    } catch (err) {
      console.error("Gas station fetching error", err);
      setError("Failed to fetch gas stations.");
      setStations(FALLBACK_STATIONS);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFavorite = async (station) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
      alert("Please login to save favorites!");
      return;
    }

    setFavoriteLoading(station.id);
    try {
      await addFavorite({
        user_id: user.id,
        place_id: String(station.id),
        place_name: station.name,
        place_address: station.address,
        type: "gas",
      });
      alert("Added to favorites!");
    } catch (err) {
      console.error("Add favorite error", err);
      alert(err.response?.data?.error || "Failed to add to favorites.");
    } finally {
      setFavoriteLoading(null);
    }
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not available; using fallback location.");
      fetchStations(FALLBACK_LOCATION.lat, FALLBACK_LOCATION.lng);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchStations(pos.coords.latitude, pos.coords.longitude);
      },
      (geoErr) => {
        console.warn("Geolocation error:", geoErr);
        setError(
          "Location permission denied or unavailable; using fallback location.",
        );
        fetchStations(FALLBACK_LOCATION.lat, FALLBACK_LOCATION.lng);
      },
    );
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-700 text-lg">Loading nearby gas stations...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
      <div className="w-full max-w-md p-4">
        <h1 className="text-xl font-bold mb-4">Nearby Gas Stations</h1>

        {error && (
          <div className="mb-4 bg-red-100 border border-red-200 text-red-700 p-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {stations.map((s) => (
            <div
              key={s.id}
              className="bg-white p-3 rounded-xl shadow flex gap-3"
            >
              <img
                src={s.image}
                className="w-24 h-24 rounded-lg object-cover"
              />

              <div className="flex-1">
                <h3 className="text-yellow-500 font-semibold">{s.name}</h3>
                <p className="text-xs text-gray-600">{s.address}</p>

                <div className="text-yellow-400">
                  {"★".repeat(Math.round(s.rating || 0))}
                </div>

                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() =>
                      navigate("/gas-station-details", { state: { station: s } })
                    }
                    className="bg-teal-500 text-white px-3 py-1 rounded text-sm hover:bg-teal-600 transition"
                  >
                    Details
                  </button>
                  <button
                    onClick={() => handleAddFavorite(s)}
                    disabled={favoriteLoading === s.id}
                    className="bg-white border border-teal-500 text-teal-500 px-3 py-1 rounded text-sm hover:bg-teal-50 transition disabled:opacity-50"
                  >
                    {favoriteLoading === s.id ? "Adding..." : "Favorite"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GasStations;