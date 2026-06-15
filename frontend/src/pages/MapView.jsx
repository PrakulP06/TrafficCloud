import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";

import { io } from "socket.io-client";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const socket = io("http://localhost:5000");

/* CLICK LOCATION */

const LocationMarker = ({
  setSelectedPosition,
}) => {

  useMapEvents({
    click(e) {
      setSelectedPosition(e.latlng);
    },
  });

  return null;
};

const MapView = () => {

  const { user } = useAuth();

  const [traffic, setTraffic] =
    useState([]);

  const [selectedPosition,
    setSelectedPosition] =
    useState(null);

  const [selectedAddress,
    setSelectedAddress] =
    useState("");

  const [loadingLocation,
    setLoadingLocation] =
    useState(false);

  const [searchAddress,
    setSearchAddress] =
    useState("");

  const [suggestions,
    setSuggestions] =
    useState([]);

  const [formData,
    setFormData] =
    useState({
      title: "",
      description: "",
      severity: "low",
      status: "slow",
    });

  /* FETCH TRAFFIC */

  const fetchTraffic = async () => {

    try {

      const response =
        await API.get("/traffic");

      setTraffic(response.data);

    } catch (error) {

      console.log(error);

    }
  };

  /* SOCKETS */

  useEffect(() => {

    fetchTraffic();

    socket.on("newTraffic", (data) => {

      setTraffic((prev) => [
        data,
        ...prev,
      ]);

    });

    return () => {

      socket.off("newTraffic");

    };

  }, []);

  /* REVERSE GEOCODING */

  useEffect(() => {

    const fetchAddress =
      async () => {

        if (!selectedPosition)
          return;

        try {

          setLoadingLocation(true);

          const response =
            await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${selectedPosition.lat}&lon=${selectedPosition.lng}`
            );

          const data =
            await response.json();

          setSelectedAddress(
            data.display_name ||
              "Unknown Location"
          );

        } catch (error) {

          console.log(error);

          setSelectedAddress(
            "Unknown Location"
          );

        } finally {

          setLoadingLocation(false);

        }
      };

    fetchAddress();

  }, [selectedPosition]);

  /* AUTOCOMPLETE SEARCH */

  const fetchSuggestions =
    async (value) => {

      setSearchAddress(value);

      if (value.length < 3) {

        setSuggestions([]);

        return;

      }

      try {

        const response =
          await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${value}, India&addressdetails=1&limit=5`
          );

        const data =
          await response.json();

        setSuggestions(data);

      } catch (error) {

        console.log(error);

      }
    };

  /* SELECT ADDRESS */

  const handleSelectSuggestion =
    (place) => {

      const lat =
        parseFloat(place.lat);

      const lng =
        parseFloat(place.lon);

      setSelectedPosition({
        lat,
        lng,
      });

      setSelectedAddress(
        place.display_name
      );

      setSearchAddress(
        place.display_name
      );

      setSuggestions([]);

    };

  /* CREATE INCIDENT */

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      if (!selectedPosition) {

        return alert(
          "Please select location"
        );

      }

      try {

        await API.post(
          "/traffic",
          {

            ...formData,

            location: {
              lat:
                selectedPosition.lat,

              lng:
                selectedPosition.lng,

              address:
                selectedAddress,
            },

          }
        );

        setFormData({
          title: "",
          description: "",
          severity: "low",
          status: "slow",
        });

        setSelectedPosition(null);

        setSelectedAddress("");

        setSearchAddress("");

        setSuggestions([]);

      } catch (error) {

        alert(
          error.response?.data
            ?.message ||
            "Failed to create incident"
        );

      }
    };

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* HEADER */}

      <div className="p-6">

        <h1 className="text-5xl font-bold mb-4">
          Live Traffic Map
        </h1>

        <p className="text-slate-400 mb-6">
          Search locations or click
          directly on the map to
          create exact traffic
          incidents.
        </p>

        {/* FORM */}

        {(user?.role === "admin" ||
          user?.role ===
            "authority") && (

          <form
            onSubmit={handleSubmit}
            className="bg-slate-900 p-6 rounded-2xl border border-slate-800 mb-6"
          >

            <h2 className="text-2xl font-bold mb-6">
              Create Incident
            </h2>

            {/* TITLE */}

            <input
              type="text"
              placeholder="Incident Title"
              value={formData.title}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  title:
                    e.target.value,
                })
              }
              className="w-full p-3 mb-4 rounded bg-slate-800"
            />

            {/* DESCRIPTION */}

            <textarea
              placeholder="Description"
              value={
                formData.description
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description:
                    e.target.value,
                })
              }
              className="w-full p-3 mb-4 rounded bg-slate-800"
            />

            {/* AUTOCOMPLETE SEARCH */}

            <div className="mb-4 relative">

              <input
                type="text"

                placeholder="Search address like Google Maps..."

                value={searchAddress}

                onChange={(e) =>
                  fetchSuggestions(
                    e.target.value
                  )
                }

                className="w-full p-3 rounded bg-slate-800"
              />

              {/* SUGGESTIONS */}

              {suggestions.length >
                0 && (

                <div className="absolute z-[9999] w-full bg-slate-800 border border-slate-700 rounded-lg mt-2 overflow-hidden shadow-2xl">

                  {suggestions.map(
                    (place) => (

                      <div
                        key={
                          place.place_id
                        }

                        onClick={() =>
                          handleSelectSuggestion(
                            place
                          )
                        }

                        className="p-3 hover:bg-slate-700 cursor-pointer border-b border-slate-700"
                      >

                        {
                          place.display_name
                        }

                      </div>
                    )
                  )}

                </div>

              )}

            </div>

            {/* SEVERITY + STATUS */}

            <div className="grid md:grid-cols-2 gap-4 mb-4">

              <select
                value={
                  formData.severity
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    severity:
                      e.target.value,
                  })
                }
                className="p-3 rounded bg-slate-800"
              >

                <option value="low">
                  Low Severity
                </option>

                <option value="medium">
                  Medium Severity
                </option>

                <option value="high">
                  High Severity
                </option>

              </select>

              <select
                value={
                  formData.status
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status:
                      e.target.value,
                  })
                }
                className="p-3 rounded bg-slate-800"
              >

                <option value="normal">
                  Normal
                </option>

                <option value="slow">
                  Slow
                </option>

                <option value="blocked">
                  Blocked
                </option>

              </select>

            </div>

            {/* LOCATION */}

            {(selectedPosition ||
              selectedAddress) && (

              <div className="bg-slate-800 p-4 rounded-lg mb-4">

                <p className="text-sm text-slate-400 mb-2">
                  Selected Location
                </p>

                {loadingLocation ? (

                  <p className="text-cyan-400">
                    Fetching address...
                  </p>

                ) : (

                  <>
                    <p className="text-cyan-400 mb-2">
                      {
                        selectedAddress
                      }
                    </p>

                    <p className="text-xs text-slate-400">
                      Latitude:{" "}
                      {selectedPosition?.lat?.toFixed(
                        6
                      )}
                    </p>

                    <p className="text-xs text-slate-400">
                      Longitude:{" "}
                      {selectedPosition?.lng?.toFixed(
                        6
                      )}
                    </p>
                  </>

                )}

              </div>

            )}

            {/* BUTTON */}

            <button className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-lg transition">
              Create Incident
            </button>

          </form>

        )}

      </div>

      {/* MAP */}

      <MapContainer
        center={[22.9734, 78.6569]}
        zoom={5}
        style={{
          height: "80vh",
          width: "100%",
        }}
      >

        {/* TILES */}

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* CLICK EVENTS */}

        <LocationMarker
          setSelectedPosition={
            setSelectedPosition
          }
        />

        {/* SELECTED MARKER */}

        {selectedPosition && (

          <Marker
            position={[
              selectedPosition.lat,
              selectedPosition.lng,
            ]}
          >

            <Popup>

              <div className="text-black">

                <h2 className="font-bold">
                  Selected Location
                </h2>

                <p>
                  {selectedAddress}
                </p>

              </div>

            </Popup>

          </Marker>

        )}

        {/* INCIDENT MARKERS */}

        {traffic.map((item) => (

          <Marker
            key={item._id}
            position={[
              item.location?.lat ||
                22.9734,

              item.location?.lng ||
                78.6569,
            ]}
          >

            <Popup>

              <div className="text-black">

                <h2 className="font-bold text-lg">
                  {item.title}
                </h2>

                <p className="mt-2">
                  {item.description}
                </p>

                <p className="mt-2">
                  Severity:{" "}
                  {item.severity}
                </p>

                <p>
                  Status:{" "}
                  {item.status}
                </p>

                <p className="mt-2 text-sm">
                  {
                    item.location
                      ?.address
                  }
                </p>

              </div>

            </Popup>

          </Marker>

        ))}

      </MapContainer>

    </div>
  );
};

export default MapView;