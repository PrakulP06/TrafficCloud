import { Link } from "react-router-dom";

const Home = () => {
  return (
  <div className="min-h-screen bg-[#020f3a] text-white pt-40 px-6">
      {/* HERO SECTION */}
      <div className="flex flex-col items-center justify-center text-center py-24">

        <h1 className="text-6xl md:text-8xl font-extrabold leading-tight">
          Smart Traffic <br /> Information System
        </h1>

        <div className="text-6xl mt-6">🚦</div>

        <p className="mt-8 text-2xl text-gray-300 max-w-4xl leading-relaxed">
          AI-powered real-time traffic monitoring and management platform
          designed for smarter cities and safer transportation.
        </p>

        {/* BUTTONS */}
        <div className="flex gap-6 mt-12 flex-wrap justify-center">

          <Link
            to="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 px-10 py-5 rounded-2xl text-2xl font-semibold transition duration-300 shadow-lg"
          >
            Live Dashboard
          </Link>

          <Link
            to="/map"
            className="border border-gray-500 hover:border-blue-400 hover:text-blue-400 px-10 py-5 rounded-2xl text-2xl font-semibold transition duration-300"
          >
            View Traffic Map
          </Link>

        </div>
      </div>

      {/* FEATURES SECTION */}
      <div className="grid md:grid-cols-3 gap-8 pb-24">

        {/* CARD 1 */}
        <div className="bg-[#1d2a4a] rounded-3xl p-10 shadow-xl hover:scale-105 transition duration-300">
          <h2 className="text-4xl font-bold mb-6">
            Real-Time Monitoring
          </h2>

          <p className="text-gray-300 text-xl leading-relaxed">
            Monitor live traffic conditions, congestion levels, accidents,
            and road activities using cloud-based smart infrastructure.
          </p>
        </div>

        {/* CARD 2 */}
        <div className="bg-[#1d2a4a] rounded-3xl p-10 shadow-xl hover:scale-105 transition duration-300">
          <h2 className="text-4xl font-bold mb-6">
            Cloud-Based System
          </h2>

          <p className="text-gray-300 text-xl leading-relaxed">
            Centralized scalable cloud infrastructure for secure data
            processing, storage, analytics, and real-time synchronization.
          </p>
        </div>

        {/* CARD 3 */}
        <div className="bg-[#1d2a4a] rounded-3xl p-10 shadow-xl hover:scale-105 transition duration-300">
          <h2 className="text-4xl font-bold mb-6">
            Smart Analytics
          </h2>

          <p className="text-gray-300 text-xl leading-relaxed">
            AI-driven analytics for traffic prediction, optimization,
            congestion detection, and intelligent route management.
          </p>
        </div>

      </div>
    </div>
  );
};

export default Home;