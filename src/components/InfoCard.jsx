import { useEffect, useState } from "react";
import serverApi from "./utils/ApiHandler";

const InfoCard = () => {
  const [indices, setIndices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIndices = async () => {
      try {
        const res = await serverApi.get("/data/index");
        const indexList = res.data.indices;

        const formatted = indexList.map((index) => ({
          name: index.name,
          value: index.price.toLocaleString(),
          change: `${index.change > 0 ? "▲" : "▼"}${Math.abs(index.change).toFixed(2)} (${index.changePercent.toFixed(2)}%)`,
          color: index.change > 0 ? "text-green-600" : "text-red-500",
        }));

        setIndices(formatted);
      } catch (error) {
        console.error("Error fetching indices:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIndices();

    const interval = setInterval(
      () => {
        fetchIndices();
      },
      10 * 60 * 1000,
    ); // 5 minutes

    return () => clearInterval(interval);
  }, []);
  return (
    <div className="mt-6  overflow-x-auto">
      <marquee scrolldelay="60" truespeed="60" behaviour="slide">
        <div className="flex space-x-4 min-w-max ">
          {loading ? (
            <p className="text-gray-500 text-sm ">Loading indices...</p>
          ) : (
            indices.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded border-l-2 border-cyan-500 shadow px-6 py-3 shrink-0"
              >
                <h2 className="text-gray-500 text-sm">{item.name}</h2>
                <p className="text-xl font-semibold text-gray-800">
                  {item.value}{" "}
                  <span className={`${item.color}`}>{item.change}</span>
                </p>
              </div>
            ))
          )}
        </div>
      </marquee>
    </div>
  );
};

export default InfoCard;
