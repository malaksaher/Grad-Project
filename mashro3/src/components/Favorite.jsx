import React, { useEffect, useState } from "react";
import { getFavorites, removeFavorite } from "../api";
import { Trash2 } from "lucide-react";

export default function Favorite() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFavorites = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
      setLoading(false);
      setError("Please login to see your favorites.");
      return;
    }

    try {
      const response = await getFavorites(user.id);
      setFavorites(response.data);
    } catch (err) {
      console.error("Failed to fetch favorites", err);
      setError("Failed to load favorites.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleDeleteFavorite = async (id) => {
    try {
      await removeFavorite(id);
      fetchFavorites();
    } catch (err) {
      console.error("Failed to remove favorite", err);
      alert("Failed to remove favorite");
    }
  };

  if (loading) return <div className="p-6">Loading favorites...</div>;

  return (
    <div className="p-6 min-h-screen bg-gray-100 flex justify-center">
      <div className="w-full max-w-md">
        <h1 className="text-xl font-bold mb-4">My Favorites</h1>

        {error && (
          <div className="bg-red-100 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        {!error && favorites.length === 0 && (
          <p className="text-gray-500 text-center mt-10">
            You haven't added any favorites yet.
          </p>
        )}

        <div className="space-y-4">
          {favorites.map((fav) => (
            <div
              key={fav.id}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-teal-600">{fav.place_name}</h3>
                  <p className="text-xs text-gray-500 mt-1">{fav.place_address}</p>
                  <span className="inline-block mt-2 px-2 py-0.5 bg-gray-100 text-[10px] rounded-full text-gray-600 uppercase font-bold">
                    {fav.type}
                  </span>
                </div>
                <button 
                  onClick={() => handleDeleteFavorite(fav.id)}
                  className="text-gray-400 hover:text-red-500 transition p-1"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
