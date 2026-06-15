import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const socket = io("http://localhost:5000");

function Dashboard() {

  const { user } = useAuth();

  const [traffic, setTraffic] =
    useState([]);

  const [searchAddress,
    setSearchAddress] =
    useState("");

  const [selectedAddress,
    setSelectedAddress] =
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

      location: {
        lat: 28.6139,
        lng: 77.2090,
        address: "New Delhi",
      },
    });

  /* FETCH TRAFFIC */

  const fetchTraffic =
    async () => {

      try {

        const response =
          await API.get(
            "/traffic"
          );

        setTraffic(
          response.data
        );

      } catch (error) {

        console.log(error);

      }
    };

  /* SOCKETS */

  useEffect(() => {

    fetchTraffic();

    socket.on(
      "newTraffic",
      (data) => {

        setTraffic(
          (prev) => [
            data,
            ...prev,
          ]
        );

      }
    );

    return () => {

      socket.off(
        "newTraffic"
      );

    };

  }, []);

  /* AUTOCOMPLETE */

  const fetchSuggestions =
    async (value) => {

      setSearchAddress(
        value
      );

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

        setSuggestions(
          data
        );

      } catch (error) {

        console.log(error);

      }
    };

  /* SELECT ADDRESS */

  const handleSelectSuggestion =
    (place) => {

      setSelectedAddress(
        place.display_name
      );

      setSearchAddress(
        place.display_name
      );

      setFormData({
        ...formData,

        location: {
          lat: parseFloat(
            place.lat
          ),

          lng: parseFloat(
            place.lon
          ),

          address:
            place.display_name,
        },
      });

      setSuggestions([]);

    };

  /* CREATE INCIDENT */

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      try {

        await API.post(
          "/traffic",
          formData
        );

        setFormData({
          title: "",
          description: "",
          severity: "low",
          status: "slow",

          location: {
            lat: 28.6139,
            lng: 77.2090,
            address:
              "New Delhi",
          },
        });

        setSearchAddress(
          ""
        );

        setSelectedAddress(
          ""
        );

        setSuggestions([]);

      } catch (error) {

        alert(
          error.response?.data
            ?.message ||
            "Failed to add traffic update"
        );

      }
    };

  /* DELETE */

  const handleDelete =
    async (id) => {

      try {

        await API.delete(
          `/traffic/${id}`
        );

        setTraffic(
          (prev) =>
            prev.filter(
              (item) =>
                item._id !== id
            )
        );

      } catch (error) {

        alert(
          error.response?.data
            ?.message ||
            "Failed to delete traffic update"
        );

      }
    };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-10">

      {/* TITLE */}

      <h1 className="text-5xl font-bold mb-6">
        Traffic Dashboard
      </h1>

      {/* STATS */}

      <div className="grid md:grid-cols-3 gap-6 mb-10">

        <div className="bg-slate-800 p-6 rounded-xl">

          <h2 className="text-xl font-bold">
            Active Alerts
          </h2>

          <p className="text-3xl mt-4">
            {traffic.length}
          </p>

        </div>

        <div className="bg-slate-800 p-6 rounded-xl">

          <h2 className="text-xl font-bold">
            Road Blocks
          </h2>

          <p className="text-3xl mt-4">
            {
              traffic.filter(
                (t) =>
                  t.status ===
                  "blocked"
              ).length
            }
          </p>

        </div>

        <div className="bg-slate-800 p-6 rounded-xl">

          <h2 className="text-xl font-bold">
            Traffic Density
          </h2>

          <p className="text-3xl mt-4">
            High
          </p>

        </div>

      </div>

      {/* FORM */}

      {(user?.role === "admin" ||
        user?.role ===
          "authority") && (

        <form
          onSubmit={
            handleSubmit
          }
          className="bg-slate-900 p-6 rounded-2xl mb-10 border border-slate-800"
        >

          <h2 className="text-2xl font-bold mb-6">
            Add Traffic Update
          </h2>

          {/* TITLE */}

          <input
            type="text"
            placeholder="Incident Title"
            value={
              formData.title
            }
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
            placeholder="Incident Description"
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

          {/* ADDRESS SEARCH */}

          <div className="mb-4 relative">

            <input
              type="text"

              placeholder="Search address like Google Maps..."

              value={
                searchAddress
              }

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

          {/* SELECTED ADDRESS */}

          {selectedAddress && (

            <div className="bg-slate-800 p-4 rounded-lg mb-4">

              <p className="text-sm text-slate-400">
                Selected Location
              </p>

              <p className="text-cyan-400">
                {
                  selectedAddress
                }
              </p>

            </div>

          )}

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

          {/* SUBMIT */}

          <button className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-lg transition">
            Add Traffic Update
          </button>

        </form>

      )}

      {/* TRAFFIC FEED */}

      <div className="grid gap-6">

        {traffic.map(
          (item) => (

            <div
              key={item._id}
              className="bg-slate-900 p-6 rounded-2xl border border-slate-800"
            >

              {/* HEADER */}

              <div className="flex justify-between items-center">

                <h2 className="text-2xl font-bold">
                  {item.title}
                </h2>

                <div className="flex gap-3 items-center">

                  <span className="text-sm bg-cyan-500 px-3 py-1 rounded-full">
                    {item.status}
                  </span>

                  {user?.role ===
                    "admin" && (

                    <button
                      onClick={() =>
                        handleDelete(
                          item._id
                        )
                      }
                      className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded-lg text-sm transition"
                    >
                      Delete
                    </button>

                  )}

                </div>

              </div>

              {/* DESCRIPTION */}

              <p className="mt-3 text-slate-300">
                {
                  item.description
                }
              </p>

              {/* DETAILS */}

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">

                <span>
                  Severity:{" "}
                  {
                    item.severity
                  }
                </span>

                <span>
                  Location:{" "}
                  {
                    item.location
                      ?.address
                  }
                </span>

                <span>
                  Posted by:{" "}
                  {item.createdBy
                    ?.name ||
                    "Unknown"}
                </span>

              </div>

            </div>

          )
        )}

      </div>

    </div>
  );
}

export default Dashboard;