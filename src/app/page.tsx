'use client';
import { useEffect, useState } from "react";
import axios from "axios";


function timeSince(date: any) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const years = Math.floor(seconds / 31536000);
  if (years > 0) return `${years} year(s) ago`;
  const months = Math.floor(seconds / 2592000);
  if (months > 0) return `${months} month(s) ago`;
  const days = Math.floor(seconds / 86400);
  return `${days} day(s) ago`;
}

// Sort numbers
function sortDetails(numbers: number[]): number[] {
  return [...numbers].sort((a, b) => a - b);
}

interface Report {
  id: number;
  detail_numbers: number[];
}

interface User {
  id: number;
  name: string;
  num_reports: number;
  reports: Report[];
  start_date: string;
}

export default function Home() {

  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]); // Default table
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [searchId, setSearchId] = useState("");
  const [error, setError] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "name", direction: "asc" });

  // Fetch users from API
  useEffect(() => {
    axios.get("/api/users")
      .then((res) => setUsers(res.data))
      .catch((err) => {
        console.error("Error fetching users:", err);
        setUsers([]);
      });
  }, []);

  useEffect(() => {
    setFilteredUsers(users);
  }, [users]);

  // Sorting
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortConfig.key === "name") {
      return sortConfig.direction === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    }
    if (sortConfig.key === "reports") {
      return sortConfig.direction === "asc"
        ? a.reports.length - b.reports.length
        : b.reports.length - a.reports.length;
    }
    return 0;
  });

  const requestSort = (key: string) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
    setSortConfig({ key, direction });
  };

  // Search by user ID
  const handleSearch = () => {
    const id = parseInt(searchId, 10);
    if (isNaN(id)) {
      setError("Please enter a valid number");
      setFilteredUsers(users);
      return;
    }
    const foundUser = users.find((u) => u.id === id);
    if (foundUser) {
      setFilteredUsers([foundUser]);
      setError("");
    } else {
      setFilteredUsers([]);
      setError(`User with ID ${id} not found`);
    }
    setSelectedUser(null);
    setSelectedReport(null);
  };

  // Reset search
  const handleReset = () => {
    setFilteredUsers(users);
    setSearchId("");
    setError("");
    setSelectedUser(null);
    setSelectedReport(null);
  };

  return (
    <div className="p-4">
      {/* Search */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          placeholder="Enter User ID"
          className="border p-2"
        />
        <button onClick={handleSearch} className="bg-blue-500 text-white px-4 py-2 rounded">
          Search
        </button>
        <button onClick={handleReset} className="bg-gray-500 text-white px-4 py-2 rounded">
          Reset
        </button>
      </div>

      {/* Error */}
      {error && <p className="text-red-500 mb-4">{error}</p>}

      {/* Users Table */}
      <h2 className="text-xl font-bold mb-4">Users</h2>
      <table className="border-collapse border border-gray-400 w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-400 p-2">Id</th>
            <th
              onClick={() => requestSort("name")}
              className="border border-gray-400 p-2 cursor-pointer"
            >
              Name {sortConfig.key === "name" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
            </th>
            <th
              onClick={() => requestSort("reports")}
              className="border border-gray-400 p-2 cursor-pointer"
            >
              Reports {sortConfig.key === "reports" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
            </th>
            <th className="border border-gray-400 p-2">Start-Date</th>
          </tr>
        </thead>
        <tbody>
          {sortedUsers.map((user) => (
            <tr
              key={user.id}
              onClick={() => {
                setSelectedUser(user);
                setSelectedReport(null);
              }}
              className="cursor-pointer hover:bg-gray-100"
            >
              <td className="border border-gray-400 p-2">{user.id}</td>
              <td className="border border-gray-400 p-2">{user.name}</td>
              <td className="border border-gray-400 p-2">{user.reports.length}</td>
              <td className="border p-2">{timeSince(user.start_date)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Reports Table */}
      {selectedUser && (
        <div className="mt-4 p-4 border rounded">
          <h2 className="font-bold">{selectedUser.name}'s Reports</h2>
          <table className="table-auto border-collapse border w-full mt-2">
            <thead>
              <tr>
                <th className="border p-2">Report ID</th>
                <th className="border p-2"># of Details</th>
              </tr>
            </thead>
            <tbody>
              {selectedUser.reports.map((report) => (
                <tr
                  key={report.id}
                  className="cursor-pointer hover:bg-gray-100"
                  onClick={() => setSelectedReport(report)}
                >
                  <td className="border p-2">{report.id}</td>
                  <td className="border p-2">{report.detail_numbers.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Numbers */}
      {selectedReport && (
        <div className="mt-4 p-4 border rounded">
          <h3 className="font-bold">
            Details for Report {selectedReport.id}
          </h3>
          <ul className="list-disc pl-6">
            {sortDetails(selectedReport.detail_numbers).map((num, idx) => (
              <li key={idx}>{num}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
