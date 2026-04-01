import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const HomePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="min-h-screen bg-gray-100">

      <header className="flex items-center justify-between px-6 py-4 bg-white shadow">
        <div className="flex items-center gap-2 font-semibold text-lg text-gray-800">
          <span className="text-xl">⬡</span>
          <span>AuthApp</span>
        </div>

        <button
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-60"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? "Signing out..." : "Sign Out"}
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">

        <div className="text-center mb-10">
          <div className="w-20 h-20 mx-auto flex items-center justify-center rounded-full bg-blue-600 text-white text-xl font-semibold mb-4">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>

          <h1 className="text-3xl font-semibold text-gray-800">
            Welcome back,{" "}
            <span className="text-blue-600">
              {user?.firstName} {user?.lastName}
            </span>
          </h1>

          <p className="text-gray-500 mt-2">
            You're successfully authenticated. Here's your profile overview.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Your Profile
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="flex flex-col">
              <span className="text-sm text-gray-500">First Name</span>
              <span className="font-medium text-gray-800">{user?.firstName}</span>
            </div>

            <div className="flex flex-col">
              <span className="text-sm text-gray-500">Last Name</span>
              <span className="font-medium text-gray-800">{user?.lastName}</span>
            </div>

            <div className="flex flex-col md:col-span-2">
              <span className="text-sm text-gray-500">Email Address</span>
              <span className="font-medium text-gray-800">{user?.email}</span>
            </div>

            <div className="flex flex-col md:col-span-2">
              <span className="text-sm text-gray-500">Member Since</span>
              <span className="font-medium text-gray-800">{joinedDate}</span>
            </div>

          </div>
        </div>

        <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg">
          <span className="text-lg">🔐</span>
          <p className="text-sm">
            Your session is secured with JWT access & refresh token rotation.
            Access tokens expire in <strong>15 minutes</strong> and are
            automatically refreshed.
          </p>
        </div>

      </main>
    </div>
  );

};