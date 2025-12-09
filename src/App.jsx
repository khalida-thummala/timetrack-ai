// src/App.jsx
import React, { useState, useEffect } from "react";
import {
  Clock,
  TrendingUp,
  PieChart as LucidePieChart,
  Calendar,
  Plus,
  Trash2,
  Edit2,
  BarChart3,
  LogOut
} from "lucide-react";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

import { auth, db } from "./config/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  ref,
  set,
  get,
  push,
  remove,
  update
} from "firebase/database";

// ------------------------------------------------------------------
// Constants
// ------------------------------------------------------------------
const COLORS = [
  "#8b5cf6",
  "#ec4899",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#84cc16"
];

const CATEGORIES = [
  "Work",
  "Study",
  "Sleep",
  "Exercise",
  "Entertainment",
  "Meals",
  "Commute",
  "Social",
  "Personal Care",
  "Other"
];

// ------------------------------------------------------------------
// App
// ------------------------------------------------------------------
export default function App() {
  // Auth & user
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // UI state
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [activities, setActivities] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [showDashboard, setShowDashboard] = useState(false);

  // Form fields
  const [activityName, setActivityName] = useState("");
  const [category, setCategory] = useState("Work");
  const [duration, setDuration] = useState("");

  // Auth fields
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ----------------------------------------------------------------
  // Auth listener
  // ----------------------------------------------------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await loadUserData(currentUser.uid);
        await loadActivitiesForDate(selectedDate, currentUser.uid);
      } else {
        setUser(null);
        setUserData(null);
        setActivities([]);
      }
      setLoading(false);
    });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      loadActivitiesForDate(selectedDate, user.uid);
    } else {
      setActivities([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, user]);

  // ----------------------------------------------------------------
  // Load profile
  // ----------------------------------------------------------------
  const loadUserData = async (uid) => {
    try {
      const snap = await get(ref(db, `users/${uid}/profile`));
      if (snap.exists()) setUserData(snap.val());
      else setUserData(null);
    } catch (err) {
      console.error("Failed to load user data:", err);
    }
  };

  // ----------------------------------------------------------------
  // Load activities (correct for your DB structure)
  // ----------------------------------------------------------------
  const loadActivitiesForDate = async (date, uid) => {
    if (!uid) {
      setActivities([]);
      return;
    }

    try {
      const activitiesRef = ref(db, `users/${uid}/activities`);
      const snapshot = await get(activitiesRef);

      if (!snapshot.exists()) {
        setActivities([]);
        return;
      }

      const data = snapshot.val();
      // Convert to array
      const list = Object.entries(data).map(([id, value]) => ({
        id,
        ...value
      }));

      // Filter by date string (you store date as "YYYY-MM-DD")
      const filtered = list.filter((item) => item.date === date);

      // Ensure duration is a number
      const normalized = filtered.map((it) => ({
        ...it,
        duration: Number(it.duration || 0)
      }));

      setActivities(normalized);
    } catch (err) {
      console.error("Error loading activities:", err);
      setActivities([]);
    }
  };

  // ----------------------------------------------------------------
  // Auth: Signup / Login
  // ----------------------------------------------------------------
  const handleAuth = async () => {
    if (authMode === "signup") {
      if (!name || !email || !password) {
        alert("Please fill in all fields");
        return;
      }
      if (password.length < 6) {
        alert("Password must be 6+ characters");
        return;
      }

      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim().toLowerCase(),
          password
        );
        const uid = cred.user.uid;

        // Save profile in RTDB
        await set(ref(db, `users/${uid}/profile`), {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          createdAt: Date.now()
        });

        // Clear form
        setName("");
        setEmail("");
        setPassword("");
        setAuthMode("login");
        alert("Account created — you can now login");
      } catch (err) {
        console.error("Signup error:", err);
        alert(err.message || "Signup failed");
      }
    } else {
      // login
      if (!email || !password) {
        alert("Please enter email/username and password");
        return;
      }

      try {
        // Support login by username (search profile)
        let loginIdentifier = email.trim().toLowerCase();
        let loginEmail = loginIdentifier;

        if (!loginIdentifier.includes("@")) {
          // username lookup
          const usersSnap = await get(ref(db, "users"));
          let found = null;
          usersSnap.forEach((u) => {
            const p = u.val().profile;
            if (p && p.name && p.name.toLowerCase() === loginIdentifier) {
              found = p.email;
            }
          });
          if (!found) {
            alert("Account not found. Please sign up.");
            return;
          }
          loginEmail = found;
        }

        await signInWithEmailAndPassword(auth, loginEmail, password);
        setEmail("");
        setPassword("");
      } catch (err) {
        console.error("Login error:", err);
        alert(err.message || "Login failed");
      }
    }
  };

  // ----------------------------------------------------------------
  // Logout
  // ----------------------------------------------------------------
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActivities([]);
      setShowDashboard(false);
    } catch (err) {
      console.error("Logout error:", err);
      alert("Logout failed");
    }
  };

  // ----------------------------------------------------------------
  // Activity operations
  // ----------------------------------------------------------------
  const getTotalMinutes = () =>
    activities.reduce((sum, a) => sum + Number(a.duration || 0), 0);

  const getRemainingMinutes = () => 1440 - getTotalMinutes();

  const handleAddActivity = async () => {
    const durationNum = parseInt(duration, 10);
    if (!activityName || !durationNum || durationNum <= 0) {
      alert("Enter valid activity name & duration");
      return;
    }

    if (getTotalMinutes() + durationNum > 1440) {
      alert("Total cannot exceed 1440 minutes");
      return;
    }

    try {
      const newRef = push(ref(db, `users/${user.uid}/activities`));
      await set(newRef, {
        name: activityName.trim(),
        category,
        duration: durationNum,
        date: selectedDate,
        createdAt: Date.now()
      });

      await loadActivitiesForDate(selectedDate, user.uid);

      setActivityName("");
      setDuration("");
      setShowAddForm(false);
    } catch (err) {
      console.error("Add activity failed:", err);
      alert("Failed to add activity");
    }
  };

  const handleEditActivity = async () => {
    if (!editingActivity) return;
    const durationNum = parseInt(duration, 10);
    if (!activityName || !durationNum || durationNum <= 0) {
      alert("Enter valid activity");
      return;
    }

    const otherTotal = activities
      .filter((a) => a.id !== editingActivity.id)
      .reduce((s, a) => s + Number(a.duration || 0), 0);

    if (otherTotal + durationNum > 1440) {
      alert("Total cannot exceed 1440 minutes");
      return;
    }

    try {
      await update(
        ref(db, `users/${user.uid}/activities/${editingActivity.id}`),
        {
          name: activityName.trim(),
          category,
          duration: durationNum,
          date: selectedDate,
          updatedAt: Date.now()
        }
      );

      await loadActivitiesForDate(selectedDate, user.uid);

      setEditingActivity(null);
      setActivityName("");
      setDuration("");
      setShowAddForm(false);
    } catch (err) {
      console.error("Edit failed:", err);
      alert("Failed to update activity");
    }
  };

  const handleDeleteActivity = async (id) => {
    if (!window.confirm("Delete this activity?")) return;
    try {
      await remove(ref(db, `users/${user.uid}/activities/${id}`));
      await loadActivitiesForDate(selectedDate, user.uid);
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete");
    }
  };

  // ----------------------------------------------------------------
  // Charts helpers
  // ----------------------------------------------------------------
  const getCategoryData = () => {
    const map = {};
    activities.forEach((a) => {
      const cat = a.category || "Other";
      map[cat] = (map[cat] || 0) + Number(a.duration || 0);
    });
    return Object.entries(map).map(([name, value]) => ({
      name,
      value,
      hours: (value / 60).toFixed(1)
    }));
  };

  const getBarData = () =>
    activities.map((a) => ({
      name: a.name.length > 15 ? a.name.slice(0, 15) + "..." : a.name,
      minutes: Number(a.duration || 0),
      hours: ((Number(a.duration || 0) / 60) || 0).toFixed(1)
    }));

  // ----------------------------------------------------------------
  // Loading skeleton
  // ----------------------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Clock className="w-16 h-16 text-purple-600 animate-spin mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------
  // Auth screen
  // ----------------------------------------------------------------
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-purple-100 rounded-2xl mb-4">
              <Clock className="w-12 h-12 text-purple-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">TimeTrack AI</h1>
            <p className="text-gray-600">Track your day, visualize your time</p>
          </div>

          <div className="space-y-4">
            {authMode === "signup" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  placeholder="Enter your name"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {authMode === "login" ? "Email or Username" : "Email"}
              </label>
              <input
                type={authMode === "login" ? "text" : "email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                placeholder={authMode === "login" ? "Enter email or username" : "Enter your email"}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                placeholder={authMode === "signup" ? "Min 6 characters" : "Enter your password"}
              />
            </div>

            <button
              onClick={handleAuth}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-semibold"
            >
              {authMode === "login" ? "Login" : "Sign Up"}
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setAuthMode(authMode === "login" ? "signup" : "login");
                setName("");
                setEmail("");
                setPassword("");
              }}
              className="text-purple-600 hover:text-purple-700 text-sm font-medium"
            >
              {authMode === "login" ? "Need an account? Sign up" : "Already have an account? Login"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------
  // Dashboard view (analytics)
  // ----------------------------------------------------------------
  if (showDashboard) {
    const categoryData = getCategoryData();
    const barData = getBarData();
    const totalMinutes = getTotalMinutes();
    const totalHours = (totalMinutes / 60).toFixed(1);

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Clock className="w-8 h-8 text-purple-600" />
              <h1 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowDashboard(false)}
                className="px-4 py-2 bg-gray-100 rounded-lg"
              >
                Back to Tracker
              </button>
              <button onClick={handleLogout} className="px-4 py-2 text-gray-600 hover:text-gray-800">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-1">{selectedDate}</h2>
                <p className="text-purple-100">Your daily time analysis</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold">{totalHours}h</div>
                <div className="text-purple-100">Total tracked</div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-700">Total Time</h3>
              </div>
              <p className="text-3xl font-bold text-gray-800">{totalMinutes} min</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-700">Activities</h3>
              </div>
              <p className="text-3xl font-bold text-gray-800">{activities.length}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-700">Categories</h3>
              </div>
              <p className="text-3xl font-bold text-gray-800">{getCategoryData().length}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <LucidePieChart className="w-6 h-6 text-purple-600" />
                Time by Category
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, hours }) => `${name}: ${hours}h`}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-purple-600" />
                Activity Duration
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="minutes" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------
  // Main tracker UI
  // ----------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Clock className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">TimeTrack AI</h1>
                <p className="text-sm text-gray-600">
                  {userData?.name} ({userData?.email})
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <button onClick={() => setShowAddForm(true)} className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2">
                <Plus className="w-4" /> Add
              </button>

              {getTotalMinutes() > 0 && (
                <button
                  onClick={() => setShowDashboard(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"
                >
                  <TrendingUp className="w-4" /> Analyse
                </button>
              )}

              <button onClick={handleLogout} className="px-3 py-2 text-gray-700 hover:text-black rounded">
                <LogOut className="w-5 h-5" /> Logout
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <Calendar className="w-5 h-5 text-gray-600" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setShowDashboard(false);
              }}
              className="px-4 py-2 border rounded"
            />
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold mb-2">Time Progress</h2>
                <p>{getTotalMinutes()} / 1440 minutes ({((getTotalMinutes() / 1440) * 100).toFixed(1)}%)</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{getRemainingMinutes()}</div>
                <div className="text-purple-100">minutes left</div>
              </div>
            </div>
            <div className="mt-4 bg-white bg-opacity-20 rounded-full h-3">
              <div
                className="bg-white h-3 rounded-full transition-all duration-500"
                style={{ width: `${(getTotalMinutes() / 1440) * 100}%` }}
              />
            </div>
          </div>

          {/* Add/Edit form */}
          {showAddForm && (
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {editingActivity ? "Edit Activity" : "Add New Activity"}
              </h3>

              <div className="space-y-4">
                <input
                  type="text"
                  value={activityName}
                  onChange={(e) => setActivityName(e.target.value)}
                  className="w-full px-4 py-2 border rounded"
                  placeholder="Activity name"
                />

                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-2 border rounded">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>

                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-4 py-2 border rounded"
                  placeholder="Duration (minutes)"
                />

                <div className="flex gap-3 mt-2">
                  <button
                    onClick={editingActivity ? handleEditActivity : handleAddActivity}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded"
                  >
                    {editingActivity ? "Update" : "Add"} Activity
                  </button>
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingActivity(null);
                      setActivityName("");
                      setDuration("");
                    }}
                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Activities list */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Activities for {selectedDate}</h3>

            {activities.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No activities logged yet. Start tracking your day!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activities.map((act) => (
                  <div key={act.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-800">{act.name}</div>
                      <div className="text-sm text-gray-500">{act.category} • {act.duration} min</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingActivity(act);
                          setShowAddForm(true);
                          setActivityName(act.name);
                          setCategory(act.category || "Work");
                          setDuration(String(act.duration || ""));
                        }}
                        className="p-2 bg-gray-100 rounded"
                        title="Edit"
                      >
                        <Edit2 />
                      </button>
                      <button
                        onClick={() => handleDeleteActivity(act.id)}
                        className="p-2 bg-red-100 rounded"
                        title="Delete"
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
