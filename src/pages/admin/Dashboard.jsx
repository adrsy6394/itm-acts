import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PhoneCall,
  PhoneOff,
  Plus,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LineChart,
  Line,
} from 'recharts';
import { apiRequest } from '../../services/api';
import { socket } from '../../services/socket';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

function DistrictsAreasManager() {
  const [districts, setDistricts] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [areaName, setAreaName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dRes, aRes] = await Promise.all([
        apiRequest('/master/districts'),
        apiRequest(`/master/areas${selectedDistrictId ? `?districtId=${selectedDistrictId}` : ''}`),
      ]);
      setDistricts(dRes.districts || []);
      setAreas(aRes.areas || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedDistrictId]);

  const handleAddDistrict = async (e) => {
    e.preventDefault();
    setError('');
    if (!districtName.trim()) return;
    try {
      await apiRequest('/master/districts', {
        method: 'POST',
        body: JSON.stringify({ name: districtName.trim() }),
      });
      setDistrictName('');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddArea = async (e) => {
    e.preventDefault();
    setError('');
    if (!areaName.trim() || !selectedDistrictId) {
      setError('Select a district and enter an area name');
      return;
    }
    try {
      await apiRequest('/master/areas', {
        method: 'POST',
        body: JSON.stringify({ name: areaName.trim(), districtId: selectedDistrictId }),
      });
      setAreaName('');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleDistrictStatus = async (d) => {
    const nextStatus = d.status === 'active' ? 'inactive' : 'active';
    if (!window.confirm(`Set district "${d.name}" to ${nextStatus}?`)) return;
    await apiRequest(`/master/districts/${d._id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    loadData();
  };

  const toggleAreaStatus = async (a) => {
    const nextStatus = a.status === 'active' ? 'inactive' : 'active';
    if (!window.confirm(`Set area "${a.name}" to ${nextStatus}?`)) return;
    await apiRequest(`/master/areas/${a._id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    loadData();
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-[#D64545]/10 border border-[#D64545]/30 text-sm text-[#D64545]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Districts */}
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#063B5B]">Districts</h2>
          <form onSubmit={handleAddDistrict} className="mt-4 flex gap-2">
            <input
              type="text"
              value={districtName}
              onChange={(e) => setDistrictName(e.target.value)}
              placeholder="New district name"
              className="flex-1 px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          <div className="mt-4 divide-y divide-[#DCE7EE] max-h-96 overflow-y-auto">
            {loading ? (
              <p className="py-4 text-sm text-[#718391]">Loading districts...</p>
            ) : districts.length === 0 ? (
              <p className="py-4 text-sm text-[#718391]">No districts added yet.</p>
            ) : (
              districts.map((d) => (
                <div key={d._id} className="py-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#142B3A]">{d.name}</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={d.status} />
                    <button
                      type="button"
                      onClick={() => toggleDistrictStatus(d)}
                      className="text-xs px-2.5 py-1 rounded border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] cursor-pointer"
                    >
                      {d.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Areas */}
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-6">
          <h2 className="text-lg font-bold text-[#063B5B]">Areas (by District)</h2>
          <form onSubmit={handleAddArea} className="mt-4 space-y-3">
            <select
              value={selectedDistrictId}
              onChange={(e) => setSelectedDistrictId(e.target.value)}
              className="w-full px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
            >
              <option value="">All Districts (select one to add area)</option>
              {districts.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                placeholder="New area name"
                className="flex-1 px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#087FC1]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-[#DCE7EE] max-h-96 overflow-y-auto">
            {areas.length === 0 ? (
              <p className="py-4 text-sm text-[#718391]">No areas found.</p>
            ) : (
              areas.map((a) => (
                <div key={a._id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-[#142B3A]">{a.name}</p>
                    <p className="text-xs text-[#718391]">{a.districtId?.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={a.status} />
                    <button
                      type="button"
                      onClick={() => toggleAreaStatus(a)}
                      className="text-xs px-2.5 py-1 rounded border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] cursor-pointer"
                    >
                      {a.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SchoolsManager() {
  const [districts, setDistricts] = useState([]);
  const [areas, setAreas] = useState([]);
  const [schools, setSchools] = useState([]);
  const [districtId, setDistrictId] = useState('');
  const [areaId, setAreaId] = useState('');
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/master/districts?status=active').then((r) => setDistricts(r.districts || []));
  }, []);

  useEffect(() => {
    if (!districtId) {
      setAreas([]);
      setAreaId('');
      return;
    }
    apiRequest(`/master/areas?districtId=${districtId}&status=active`).then((r) =>
      setAreas(r.areas || [])
    );
  }, [districtId]);

  const loadSchools = async () => {
    const qs = new URLSearchParams();
    if (districtId) qs.set('districtId', districtId);
    if (areaId) qs.set('areaId', areaId);
    if (search.trim()) qs.set('search', search.trim());
    const res = await apiRequest(`/master/schools?${qs.toString()}`);
    setSchools(res.schools || []);
  };

  useEffect(() => {
    loadSchools();
  }, [districtId, areaId, search]);

  const handleAddSchool = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !districtId || !areaId) {
      setError('Select district, area, and enter school/college name');
      return;
    }
    try {
      await apiRequest('/master/schools', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), districtId, areaId }),
      });
      setName('');
      loadSchools();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleStatus = async (s) => {
    const nextStatus = s.status === 'active' ? 'inactive' : 'active';
    if (!window.confirm(`Set "${s.name}" to ${nextStatus}?`)) return;
    await apiRequest(`/master/schools/${s._id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    loadSchools();
  };

  return (
    <div className="bg-white border border-[#DCE7EE] rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-bold text-[#063B5B]">Schools / Colleges</h2>
      {error && (
        <div className="p-3 rounded-lg bg-[#D64545]/10 text-sm text-[#D64545]">{error}</div>
      )}

      <form onSubmit={handleAddSchool} className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <select
          value={districtId}
          onChange={(e) => setDistrictId(e.target.value)}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>
        <select
          value={areaId}
          onChange={(e) => setAreaId(e.target.value)}
          disabled={!districtId}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white disabled:bg-[#F5F9FC]"
        >
          <option value="">Select Area</option>
          {areas.map((a) => (
            <option key={a._id} value={a._id}>{a.name}</option>
          ))}
        </select>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="School / College Name"
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#e67c00] text-white text-sm font-semibold cursor-pointer"
        >
          Add School/College
        </button>
      </form>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search schools..."
        className="w-full sm:w-72 px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
            <tr>
              <th className="py-2.5 px-3 font-semibold">School / College</th>
              <th className="py-2.5 px-3 font-semibold">District</th>
              <th className="py-2.5 px-3 font-semibold">Area</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE7EE]">
            {schools.map((s) => (
              <tr key={s._id}>
                <td className="py-2.5 px-3 font-medium">{s.name}</td>
                <td className="py-2.5 px-3">{s.districtId?.name}</td>
                <td className="py-2.5 px-3">{s.areaId?.name}</td>
                <td className="py-2.5 px-3"><StatusBadge status={s.status} /></td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleStatus(s)}
                    className="text-xs px-2.5 py-1 rounded border border-[#DCE7EE] text-[#063B5B] hover:bg-[#EAF7FD] cursor-pointer"
                  >
                    {s.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
            {schools.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[#718391]">
                  No schools/colleges found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboard({ section }) {
  if (section === 'districts-areas') return <DistrictsAreasManager />;
  if (section === 'schools') return <SchoolsManager />;

  const [data, setData] = useState(null);
  const [filters, setFilters] = useState({
    session: '',
    district: '',
    class: '',
    course: '',
  });
  const [loading, setLoading] = useState(true);

  const loadDashboard = (silent = false) => {
    if (!silent) setLoading(true);
    const qs = new URLSearchParams(
      Object.entries(filters).filter(([, v]) => v !== '')
    ).toString();
    apiRequest(`/reports/dashboard${qs ? `?${qs}` : ''}`)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => {
        if (!silent) setLoading(false);
      });
  };

  useEffect(() => {
    const timer = setTimeout(() => loadDashboard(false), 300);
    return () => clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    const onLiveUpdate = () => loadDashboard(true);
    socket.on('calling:updated', onLiveUpdate);
    socket.on('assignment:updated', onLiveUpdate);
    return () => {
      socket.off('calling:updated', onLiveUpdate);
      socket.off('assignment:updated', onLiveUpdate);
    };
  }, [filters]);

  const s = data?.summary || {};

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <select
          value={filters.session}
          onChange={(e) => setFilters((f) => ({ ...f, session: e.target.value }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Sessions</option>
          <option value="2026-27">Session 2026-27</option>
          <option value="2026--27">Session 2026–27</option>
        </select>
        <input
          type="text"
          value={filters.district}
          onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value }))}
          placeholder="Filter by District"
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
        <select
          value={filters.class}
          onChange={(e) => setFilters((f) => ({ ...f, class: e.target.value }))}
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm bg-white"
        >
          <option value="">All Classes</option>
          <option value="10">Class 10</option>
          <option value="12">Class 12</option>
        </select>
        <input
          type="text"
          value={filters.course}
          onChange={(e) => setFilters((f) => ({ ...f, course: e.target.value }))}
          placeholder="Stream (Biology, Maths...)"
          className="px-3 py-2 border border-[#DCE7EE] rounded-lg text-sm"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={loading ? '—' : s.totalStudents} icon={Users} accent="navy" />
        <StatCard label="Active Faculty" value={loading ? '—' : s.totalActiveFaculty} icon={UserCheck} accent="blue" />
        <StatCard label="Assigned Students" value={loading ? '—' : s.totalAssigned} icon={PhoneCall} accent="blue" />
        <StatCard label="Pending Calls" value={loading ? '—' : s.pendingCalls} icon={Clock} accent="amber" />
        <StatCard label="Attempted Calls" value={loading ? '—' : s.attemptedCalls} icon={PhoneCall} accent="navy" />
        <StatCard label="Interested Students" value={loading ? '—' : s.interestedCount} icon={CheckCircle2} accent="green" />
        <StatCard label="Follow-ups Required" value={loading ? '—' : s.followUpCount} icon={Clock} accent="orange" />
        <StatCard label="Unsuccessful / Not Int." value={loading ? '—' : (s.unsuccessfulCount || 0) + (s.notInterestedCount || 0)} icon={PhoneOff} accent="red" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5">
          <h3 className="text-base font-bold text-[#063B5B] mb-4">Calling Progress</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.charts?.callingProgress || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE7EE" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="calls" stroke="#087FC1" strokeWidth={2} name="Calls" />
                <Line type="monotone" dataKey="interested" stroke="#198754" strokeWidth={2} name="Interested" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5">
          <h3 className="text-base font-bold text-[#063B5B] mb-4">District-wise Student Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.charts?.districtDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE7EE" />
                <XAxis dataKey="district" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#087FC1" radius={[6, 6, 0, 0]} name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-[#DCE7EE] rounded-2xl p-5">
        <h3 className="text-base font-bold text-[#063B5B] mb-3">Recent Calling Activity</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F9FC] text-[#063B5B] border-y border-[#DCE7EE]">
              <tr>
                <th className="py-2 px-3 font-semibold">Student</th>
                <th className="py-2 px-3 font-semibold">Mobile (Masked)</th>
                <th className="py-2 px-3 font-semibold">Faculty</th>
                <th className="py-2 px-3 font-semibold">Outcome</th>
                <th className="py-2 px-3 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE7EE]">
              {(data?.recentActivity?.calls || []).map((c) => (
                <tr key={c._id}>
                  <td className="py-2 px-3 font-medium">{c.studentId?.studentName || '—'}</td>
                  <td className="py-2 px-3 font-mono text-xs">{c.studentId?.mobile || '—'}</td>
                  <td className="py-2 px-3">{c.facultyId?.name || '—'}</td>
                  <td className="py-2 px-3"><StatusBadge status={c.callStatus} /></td>
                  <td className="py-2 px-3 text-xs text-[#718391]">
                    {new Date(c.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {(!data?.recentActivity?.calls || data.recentActivity.calls.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-[#718391]">
                    No calling activity recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
