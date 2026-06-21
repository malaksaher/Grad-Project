import React, { useEffect, useState } from "react";
import { getCareCenters, addFavorite } from "../api";

export default function CareCenters() {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favoriteLoading, setFavoriteLoading] = useState(null);

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        const res = await getCareCenters();
        setCenters(res.data);
      } catch (err) {
        console.error("Failed to fetch care centers", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCenters();
  }, []);

  const handleAddFavorite = async (center) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
      alert("Please login to save favorites!");
      return;
    }

    setFavoriteLoading(center.id);
    try {
      await addFavorite({
        user_id: user.id,
        place_id: String(center.id),
        place_name: center.name,
        place_address: center.address,
        type: "center",
      });
      alert("Added to favorites!");
    } catch (err) {
      console.error("Add favorite error", err);
      alert(err.response?.data?.error || "Failed to add to favorites.");
    } finally {
      setFavoriteLoading(null);
    }
  };

  if (loading) return <div className="p-6">Loading care centers...</div>;

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
      <div className="w-full max-w-md p-4">
        <h1 className="text-xl font-bold mb-4">Nearby Care Centers</h1>

        <div className="space-y-4">
          {centers.map((c) => (
            <div key={c.id} className="bg-white p-3 rounded-xl shadow flex gap-3">
              <img src={c.image} className="w-24 h-24 rounded-lg object-cover" alt={c.name} />
              <div className="flex-1">
                <h3 className="text-teal-600 font-semibold">{c.name}</h3>
                <p className="text-xs text-gray-600">{c.address}</p>
                <div className="text-yellow-400 mt-1">{"★".repeat(Math.round(c.rating || 0))}</div>
                <div className="flex gap-2 mt-2">
                  <button className="bg-teal-500 text-white px-3 py-1 rounded text-xs hover:bg-teal-600 transition">Details</button>
                  <button
                    onClick={() => handleAddFavorite(c)}
                    disabled={favoriteLoading === c.id}
                    className="bg-white border border-teal-500 text-teal-500 px-3 py-1 rounded text-xs hover:bg-teal-50 transition disabled:opacity-50"
                  >
                    {favoriteLoading === c.id ? "Adding..." : "Favorite"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
