import { useEffect, useState } from "react";
import { Pill, Users, Truck, FileText, TrendingUp, AlertTriangle, Clock, Activity, IndianRupee, ReceiptText, Boxes } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface DashboardData {
  medicines: number;
  customers: number;
  suppliers: number;
  invoices: number;
}

export default function Dashboard() {
  const { branchId } = useAuth();
  const [data, setData] = useState<DashboardData>({
    medicines: 0,
    customers: 0,
    suppliers: 0,
    invoices: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, [branchId]);

  async function loadDashboard() {
    try {
      const branchQuery = branchId ? `?branch_id=${branchId}` : '';
      const result = await apiFetch(`/api/dashboard${branchQuery}`);

      setData({
        medicines: result.medicines || 0,
        customers: result.customers || 0,
        suppliers: result.suppliers || 0,
        invoices: result.invoices || 0,
      });
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  }

  const chartData = [
    { day: 'Mon', sales: 0 },
    { day: 'Tue', sales: 0 },
    { day: 'Wed', sales: 0 },
    { day: 'Thu', sales: 0 },
    { day: 'Fri', sales: 0 },
    { day: 'Sat', sales: 0 },
    { day: 'Sun', sales: 0 },
  ];

  if (loading) {
    return (
      <div className="muted" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 256 }}>
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">A quick look at today's counter, stock, and revenue.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-brand"><Pill size={18} /></div>
          <div>
            <div className="stat-label">Medicines</div>
            <div className="stat-value">{data.medicines}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-brand"><Users size={18} /></div>
          <div>
            <div className="stat-label">Customers</div>
            <div className="stat-value">{data.customers}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-amber"><Truck size={18} /></div>
          <div>
            <div className="stat-label">Suppliers</div>
            <div className="stat-value">{data.suppliers}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-brand"><FileText size={18} /></div>
          <div>
            <div className="stat-label">Invoices</div>
            <div className="stat-value">{data.invoices}</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h3>Sales this week</h3>
            <TrendingUp size={16} className="muted" />
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} width={40} />
                <Tooltip />
                <Bar dataKey="sales" fill="var(--brand)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>Quick stats</h3>
            <Activity size={16} className="muted" />
          </div>
          <div className="mini-list">
            <div className="mini-row">
              <div>
                <div className="mini-title">Total medicines</div>
                <div className="small muted">In your inventory</div>
              </div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 19 }}>{data.medicines}</div>
            </div>
            <div className="mini-row">
              <div>
                <div className="mini-title">Active suppliers</div>
                <div className="small muted">Registered partners</div>
              </div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 19 }}>{data.suppliers}</div>
            </div>
            <div className="mini-row">
              <div>
                <div className="mini-title">Total customers</div>
                <div className="small muted">Walk-ins & regulars</div>
              </div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 19 }}>{data.customers}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
