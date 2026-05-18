import { useState, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// ── Seed Data ──────────────────────────────────────────────────────────────
const SEED_PRODUCTS = [
  { id: 1, name: "كريم مرطب فاخر", category: "عناية بالبشرة", purchasePrice: 45, sellingPrice: 85, stock: 120, supplier: "شركة جمال الشرق", alertAt: 20 },
  { id: 2, name: "ظل عيون باليت", category: "مكياج", purchasePrice: 30, sellingPrice: 65, stock: 80, supplier: "دار الجمال", alertAt: 15 },
  { id: 3, name: "أحمر شفاه مات", category: "مكياج", purchasePrice: 18, sellingPrice: 40, stock: 9, supplier: "دار الجمال", alertAt: 10 },
  { id: 4, name: "سيروم فيتامين سي", category: "عناية بالبشرة", purchasePrice: 60, sellingPrice: 120, stock: 55, supplier: "مستحضرات الطبيعة", alertAt: 10 },
  { id: 5, name: "بودرة تثبيت شفافة", category: "مكياج", purchasePrice: 25, sellingPrice: 55, stock: 40, supplier: "دار الجمال", alertAt: 10 },
  { id: 6, name: "زيت شعر أرغان", category: "عناية بالشعر", purchasePrice: 35, sellingPrice: 75, stock: 6, supplier: "مستحضرات الطبيعة", alertAt: 10 },
];
const SEED_SALES = [
  { id: 1001, customer: "سارة أحمد", phone: "01012345678", product: 1, productName: "كريم مرطب فاخر", qty: 3, unitPrice: 85, shipping: 25, payment: "فودافون كاش", status: "تم التوصيل", date: "2025-05-10" },
  { id: 1002, customer: "منى محمد", phone: "01098765432", product: 2, productName: "ظل عيون باليت", qty: 2, unitPrice: 65, shipping: 20, payment: "نقدي", status: "تم الشحن", date: "2025-05-12" },
  { id: 1003, customer: "هبة علي", phone: "01155443322", product: 4, productName: "سيروم فيتامين سي", qty: 1, unitPrice: 120, shipping: 15, payment: "فودافون كاش", status: "معلق", date: "2025-05-14" },
  { id: 1004, customer: "نور خالد", phone: "01223344556", product: 3, productName: "أحمر شفاه مات", qty: 5, unitPrice: 40, shipping: 30, payment: "إنستاباي", status: "مرتجع", date: "2025-05-08" },
];
const SEED_EXPENSES = [
  { id: 1, type: "إعلانات", amount: 500, note: "إعلانات فيسبوك مايو", date: "2025-05-01" },
  { id: 2, type: "شحن", amount: 200, note: "رسوم شركة الشحن", date: "2025-05-05" },
  { id: 3, type: "تغليف", amount: 150, note: "أكياس وعبوات تغليف", date: "2025-05-06" },
  { id: 4, type: "نقل", amount: 80, note: "توصيل بضاعة من المورد", date: "2025-05-10" },
];
const SEED_VODAFONE = [
  { id: 1, type: "وارد", amount: 255, from: "سارة أحمد", note: "دفع طلب 1001", date: "2025-05-10", orderId: 1001 },
  { id: 2, type: "وارد", amount: 120, from: "هبة علي", note: "دفع طلب 1003", date: "2025-05-14", orderId: 1003 },
  { id: 3, type: "صادر", amount: 500, from: "شركة جمال الشرق", note: "دفع فاتورة موردين", date: "2025-05-07", orderId: null },
];
const SEED_RETURNS = [
  { id: 1, orderId: 1004, customer: "نور خالد", product: "أحمر شفاه مات", qty: 5, reason: "لون مختلف عن الصورة", loss: 200, date: "2025-05-09" },
];

const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const MONTHLY_DATA = MONTHS.map((m, i) => ({
  name: m,
  مبيعات: [8200,9100,7800,10500,12300,11000,9800,13200,10700,11500,9300,14000][i],
  أرباح: [2800,3200,2600,3900,4500,4100,3600,5100,4000,4300,3400,5600][i],
  مرتجعات: [300,200,450,180,250,320,190,410,270,300,230,380][i],
}));

const STATUS_COLORS = { "معلق":"#f59e0b","تم الشحن":"#3b82f6","تم التوصيل":"#10b981","مرتجع":"#ef4444","ملغي":"#6b7280" };
const PIE_COLORS = ["#6366f1","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444"];

const fmt = n => Number(n).toLocaleString("ar-EG");

// ── Modal ──────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem" }}>
      <div style={{ background:"var(--bg-card)",borderRadius:16,width:"100%",maxWidth:520,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"1.25rem 1.5rem",borderBottom:"1px solid var(--border)" }}>
          <h3 style={{ margin:0,fontSize:17,fontWeight:600,color:"var(--text)" }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none",border:"none",cursor:"pointer",fontSize:22,color:"var(--text-muted)",lineHeight:1 }}>×</button>
        </div>
        <div style={{ padding:"1.5rem" }}>{children}</div>
      </div>
    </div>
  );
}

// ── Form Field ─────────────────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div style={{ marginBottom:"1rem" }}>
      <label style={{ display:"block",fontSize:13,color:"var(--text-muted)",marginBottom:4,fontWeight:500 }}>{label}</label>
      {children}
    </div>
  );
}

const INPUT = { width:"100%",padding:"10px 12px",borderRadius:8,border:"1px solid var(--border)",background:"var(--bg)",color:"var(--text)",fontSize:14,boxSizing:"border-box",fontFamily:"inherit",direction:"rtl" };
const BTN = (variant="primary") => ({
  padding:"10px 20px",borderRadius:8,border:"none",cursor:"pointer",fontSize:14,fontWeight:600,
  background: variant==="primary" ? "var(--accent)" : variant==="danger" ? "#ef4444" : "var(--bg-hover)",
  color: variant==="ghost" ? "var(--text)" : "#fff",
  transition:"opacity .15s",
});

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color="#6366f1", icon }) {
  return (
    <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)",display:"flex",flexDirection:"column",gap:8 }}>
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <span style={{ fontSize:13,color:"var(--text-muted)",fontWeight:500 }}>{label}</span>
        <div style={{ width:36,height:36,borderRadius:8,background:color+"20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>{icon}</div>
      </div>
      <div style={{ fontSize:22,fontWeight:700,color:"var(--text)" }}>{value}</div>
      {sub && <div style={{ fontSize:12,color:"var(--text-muted)" }}>{sub}</div>}
    </div>
  );
}

// ── Badge ──────────────────────────────────────────────────────────────────
function Badge({ label, color }) {
  return <span style={{ padding:"3px 10px",borderRadius:20,fontSize:12,fontWeight:600,background:color+"20",color }}>{label}</span>;
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [sales, setSales] = useState(SEED_SALES);
  const [expenses, setExpenses] = useState(SEED_EXPENSES);
  const [vodafone, setVodafone] = useState(SEED_VODAFONE);
  const [returns, setReturns] = useState(SEED_RETURNS);

  const [modal, setModal] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});

  const theme = {
    "--bg": dark ? "#0f172a" : "#f8fafc",
    "--bg-card": dark ? "#1e293b" : "#ffffff",
    "--bg-hover": dark ? "#334155" : "#f1f5f9",
    "--text": dark ? "#f1f5f9" : "#0f172a",
    "--text-muted": dark ? "#94a3b8" : "#64748b",
    "--border": dark ? "#334155" : "#e2e8f0",
    "--accent": "#6366f1",
    "--sidebar": dark ? "#1e293b" : "#1e1b4b",
  };

  const closeModal = () => { setModal(null); setEditItem(null); setForm({}); };
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // ── Derived Stats ──────────────────────────────────────────────────────
  const totalSales = useMemo(() => sales.filter(s => s.status !== "مرتجع" && s.status !== "ملغي").reduce((a, s) => a + (s.qty * s.unitPrice + s.shipping), 0), [sales]);
  const totalCost = useMemo(() => sales.filter(s => s.status !== "مرتجع" && s.status !== "ملغي").reduce((a, s) => { const p = products.find(pr => pr.id === s.product); return a + (p ? p.purchasePrice * s.qty : 0) + s.shipping; }, 0), [sales, products]);
  const totalExpenses = useMemo(() => expenses.reduce((a, e) => a + e.amount, 0), [expenses]);
  const netProfit = totalSales - totalCost - totalExpenses;
  const inventoryValue = useMemo(() => products.reduce((a, p) => a + p.stock * p.purchasePrice, 0), [products]);
  const returnLoss = useMemo(() => returns.reduce((a, r) => a + r.loss, 0), [returns]);

  const topProducts = useMemo(() => {
    const map = {};
    sales.filter(s => s.status !== "مرتجع").forEach(s => { map[s.productName] = (map[s.productName] || 0) + s.qty * s.unitPrice; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, value]) => ({ name, value }));
  }, [sales]);

  const expenseByType = useMemo(() => {
    const map = {};
    expenses.forEach(e => { map[e.type] = (map[e.type] || 0) + e.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  // ── Sidebar nav ───────────────────────────────────────────────────────
  const NAV = [
    { id:"dashboard", icon:"📊", label:"لوحة التحكم" },
    { id:"products",  icon:"📦", label:"المنتجات" },
    { id:"sales",     icon:"🛒", label:"المبيعات" },
    { id:"expenses",  icon:"💸", label:"المصروفات" },
    { id:"vodafone",  icon:"📱", label:"فودافون كاش" },
    { id:"returns",   icon:"↩️", label:"المرتجعات" },
    { id:"reports",   icon:"📈", label:"التقارير" },
  ];

  // ── Render panels ─────────────────────────────────────────────────────
  const renderDashboard = () => (
    <div>
      <h2 style={{ fontSize:20,fontWeight:700,color:"var(--text)",marginBottom:"1.5rem" }}>لوحة التحكم</h2>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:"2rem" }}>
        <StatCard label="إجمالي المبيعات" value={fmt(totalSales) + " ج"} icon="💰" color="#10b981" />
        <StatCard label="صافي الربح" value={fmt(Math.round(netProfit)) + " ج"} icon="📈" color="#6366f1" />
        <StatCard label="قيمة المخزون" value={fmt(inventoryValue) + " ج"} icon="📦" color="#f59e0b" />
        <StatCard label="خسائر المرتجعات" value={fmt(returnLoss) + " ج"} icon="↩️" color="#ef4444" />
        <StatCard label="إجمالي المصروفات" value={fmt(totalExpenses) + " ج"} icon="💸" color="#ec4899" />
        <StatCard label="عدد الطلبات" value={sales.length} icon="🛒" color="#3b82f6" />
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:16,marginBottom:"2rem" }}>
        <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)" }}>
          <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",marginBottom:"1rem",margin:"0 0 1rem" }}>المبيعات والأرباح الشهرية</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={MONTHLY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke={dark?"#334155":"#e2e8f0"} />
              <XAxis dataKey="name" tick={{ fontSize:10, fill:"var(--text-muted)" }} />
              <YAxis tick={{ fontSize:10, fill:"var(--text-muted)" }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="مبيعات" stroke="#6366f1" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="أرباح" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)" }}>
          <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",margin:"0 0 1rem" }}>أعلى المنتجات مبيعاً</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={dark?"#334155":"#e2e8f0"} />
              <XAxis type="number" tick={{ fontSize:10,fill:"var(--text-muted)" }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize:10,fill:"var(--text-muted)" }} width={110} />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:16 }}>
        <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)" }}>
          <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",margin:"0 0 1rem" }}>المرتجعات الشهرية</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={MONTHLY_DATA.slice(0,6)}>
              <CartesianGrid strokeDasharray="3 3" stroke={dark?"#334155":"#e2e8f0"} />
              <XAxis dataKey="name" tick={{ fontSize:10,fill:"var(--text-muted)" }} />
              <YAxis tick={{ fontSize:10,fill:"var(--text-muted)" }} />
              <Tooltip />
              <Bar dataKey="مرتجعات" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)" }}>
          <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",margin:"0 0 1rem" }}>تنبيهات المخزون</h3>
          {products.filter(p => p.stock <= p.alertAt).length === 0
            ? <p style={{ color:"var(--text-muted)",fontSize:14 }}>لا توجد تنبيهات حالياً ✅</p>
            : products.filter(p => p.stock <= p.alertAt).map(p => (
                <div key={p.id} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid var(--border)" }}>
                  <span style={{ fontSize:14,color:"var(--text)" }}>{p.name}</span>
                  <Badge label={`متبقي ${p.stock}`} color="#ef4444" />
                </div>
              ))
          }
        </div>
      </div>
    </div>
  );

  // ── Products ─────────────────────────────────────────────────────────
  const openAddProduct = () => {
    setForm({ name:"",category:"",purchasePrice:"",sellingPrice:"",stock:"",supplier:"",alertAt:10 });
    setEditItem(null);
    setModal("product");
  };
  const openEditProduct = (p) => { setForm({ ...p }); setEditItem(p); setModal("product"); };
  const saveProduct = () => {
    const p = { ...form, purchasePrice:+form.purchasePrice, sellingPrice:+form.sellingPrice, stock:+form.stock, alertAt:+form.alertAt };
    if (editItem) setProducts(ps => ps.map(x => x.id === editItem.id ? { ...p, id:editItem.id } : x));
    else setProducts(ps => [...ps, { ...p, id: Date.now() }]);
    closeModal();
  };
  const deleteProduct = (id) => setProducts(ps => ps.filter(p => p.id !== id));

  const renderProducts = () => (
    <div>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem" }}>
        <h2 style={{ fontSize:20,fontWeight:700,color:"var(--text)",margin:0 }}>إدارة المنتجات</h2>
        <button style={BTN()} onClick={openAddProduct}>+ إضافة منتج</button>
      </div>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
          <thead>
            <tr style={{ background:"var(--bg-hover)" }}>
              {["المنتج","الفئة","سعر الشراء","سعر البيع","المخزون","المورد","الحالة","إجراءات"].map(h => (
                <th key={h} style={{ padding:"10px 14px",textAlign:"right",fontWeight:600,color:"var(--text-muted)",borderBottom:"1px solid var(--border)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderBottom:"1px solid var(--border)" }}>
                <td style={{ padding:"10px 14px",color:"var(--text)",fontWeight:500 }}>{p.name}</td>
                <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{p.category}</td>
                <td style={{ padding:"10px 14px",color:"var(--text)" }}>{fmt(p.purchasePrice)} ج</td>
                <td style={{ padding:"10px 14px",color:"#10b981",fontWeight:600 }}>{fmt(p.sellingPrice)} ج</td>
                <td style={{ padding:"10px 14px" }}><Badge label={p.stock} color={p.stock <= p.alertAt ? "#ef4444" : "#10b981"} /></td>
                <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{p.supplier}</td>
                <td style={{ padding:"10px 14px" }}>
                  {p.stock <= p.alertAt ? <Badge label="مخزون منخفض" color="#ef4444" /> : <Badge label="متاح" color="#10b981" />}
                </td>
                <td style={{ padding:"10px 14px",display:"flex",gap:8 }}>
                  <button style={{ ...BTN("ghost"),padding:"6px 12px",fontSize:12 }} onClick={() => openEditProduct(p)}>تعديل</button>
                  <button style={{ ...BTN("danger"),padding:"6px 12px",fontSize:12 }} onClick={() => deleteProduct(p.id)}>حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "product" && (
        <Modal title={editItem ? "تعديل منتج" : "إضافة منتج"} onClose={closeModal}>
          <Field label="اسم المنتج"><input style={INPUT} value={form.name||""} onChange={e=>setF("name",e.target.value)} /></Field>
          <Field label="الفئة">
            <select style={INPUT} value={form.category||""} onChange={e=>setF("category",e.target.value)}>
              <option value="">اختر الفئة</option>
              {["عناية بالبشرة","مكياج","عناية بالشعر","عطور","أخرى"].map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Field label="سعر الشراء (ج)"><input style={INPUT} type="number" value={form.purchasePrice||""} onChange={e=>setF("purchasePrice",e.target.value)} /></Field>
            <Field label="سعر البيع (ج)"><input style={INPUT} type="number" value={form.sellingPrice||""} onChange={e=>setF("sellingPrice",e.target.value)} /></Field>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Field label="الكمية"><input style={INPUT} type="number" value={form.stock||""} onChange={e=>setF("stock",e.target.value)} /></Field>
            <Field label="تنبيه عند"><input style={INPUT} type="number" value={form.alertAt||""} onChange={e=>setF("alertAt",e.target.value)} /></Field>
          </div>
          <Field label="المورد"><input style={INPUT} value={form.supplier||""} onChange={e=>setF("supplier",e.target.value)} /></Field>
          <div style={{ display:"flex",gap:8,justifyContent:"flex-end",marginTop:"0.5rem" }}>
            <button style={BTN("ghost")} onClick={closeModal}>إلغاء</button>
            <button style={BTN()} onClick={saveProduct}>حفظ</button>
          </div>
        </Modal>
      )}
    </div>
  );

  // ── Sales ─────────────────────────────────────────────────────────────
  const openAddSale = () => {
    setForm({ customer:"",phone:"",product:"",qty:1,shipping:0,payment:"نقدي",status:"معلق",date:new Date().toISOString().slice(0,10) });
    setEditItem(null);
    setModal("sale");
  };
  const saveSale = () => {
    const prod = products.find(p => p.id === +form.product);
    const s = { ...form, id:editItem?editItem.id:Date.now(), product:+form.product, productName:prod?.name||"", qty:+form.qty, unitPrice:prod?.sellingPrice||0, shipping:+form.shipping };
    if (editItem) setSales(ss => ss.map(x => x.id === editItem.id ? s : x));
    else setSales(ss => [...ss, s]);
    closeModal();
  };
  const deleteSale = (id) => setSales(ss => ss.filter(s => s.id !== id));

  const renderSales = () => (
    <div>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem" }}>
        <h2 style={{ fontSize:20,fontWeight:700,color:"var(--text)",margin:0 }}>إدارة المبيعات</h2>
        <button style={BTN()} onClick={openAddSale}>+ طلب جديد</button>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10,marginBottom:"1.5rem" }}>
        {Object.entries(STATUS_COLORS).map(([s, c]) => (
          <div key={s} style={{ background:"var(--bg-card)",borderRadius:10,padding:"12px",border:"1px solid var(--border)",textAlign:"center" }}>
            <div style={{ fontSize:18,fontWeight:700,color:c }}>{sales.filter(x=>x.status===s).length}</div>
            <div style={{ fontSize:12,color:"var(--text-muted)",marginTop:2 }}>{s}</div>
          </div>
        ))}
      </div>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
          <thead>
            <tr style={{ background:"var(--bg-hover)" }}>
              {["رقم الطلب","العميل","المنتج","الكمية","الإجمالي","الدفع","الحالة","التاريخ","إجراءات"].map(h => (
                <th key={h} style={{ padding:"10px 14px",textAlign:"right",fontWeight:600,color:"var(--text-muted)",borderBottom:"1px solid var(--border)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sales.map(s => (
              <tr key={s.id} style={{ borderBottom:"1px solid var(--border)" }}>
                <td style={{ padding:"10px 14px",color:"var(--accent)",fontWeight:600 }}>#{s.id}</td>
                <td style={{ padding:"10px 14px",color:"var(--text)",fontWeight:500 }}>{s.customer}<br/><span style={{ fontSize:11,color:"var(--text-muted)" }}>{s.phone}</span></td>
                <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{s.productName}</td>
                <td style={{ padding:"10px 14px",color:"var(--text)" }}>{s.qty}</td>
                <td style={{ padding:"10px 14px",color:"var(--text)",fontWeight:600 }}>{fmt(s.qty*s.unitPrice+s.shipping)} ج</td>
                <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{s.payment}</td>
                <td style={{ padding:"10px 14px" }}><Badge label={s.status} color={STATUS_COLORS[s.status]||"#6b7280"} /></td>
                <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{s.date}</td>
                <td style={{ padding:"10px 14px",display:"flex",gap:6 }}>
                  <button style={{ ...BTN("ghost"),padding:"6px 12px",fontSize:12 }} onClick={()=>{ setForm({...s}); setEditItem(s); setModal("sale"); }}>تعديل</button>
                  <button style={{ ...BTN("danger"),padding:"6px 12px",fontSize:12 }} onClick={()=>deleteSale(s.id)}>حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "sale" && (
        <Modal title={editItem ? "تعديل طلب" : "طلب جديد"} onClose={closeModal}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Field label="اسم العميل"><input style={INPUT} value={form.customer||""} onChange={e=>setF("customer",e.target.value)} /></Field>
            <Field label="رقم الهاتف"><input style={INPUT} value={form.phone||""} onChange={e=>setF("phone",e.target.value)} /></Field>
          </div>
          <Field label="المنتج">
            <select style={INPUT} value={form.product||""} onChange={e=>setF("product",e.target.value)}>
              <option value="">اختر المنتج</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} — {p.sellingPrice} ج</option>)}
            </select>
          </Field>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Field label="الكمية"><input style={INPUT} type="number" value={form.qty||1} onChange={e=>setF("qty",e.target.value)} /></Field>
            <Field label="رسوم الشحن"><input style={INPUT} type="number" value={form.shipping||0} onChange={e=>setF("shipping",e.target.value)} /></Field>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Field label="طريقة الدفع">
              <select style={INPUT} value={form.payment||""} onChange={e=>setF("payment",e.target.value)}>
                {["نقدي","فودافون كاش","إنستاباي","تحويل بنكي"].map(p=><option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="حالة الطلب">
              <select style={INPUT} value={form.status||""} onChange={e=>setF("status",e.target.value)}>
                {Object.keys(STATUS_COLORS).map(s=><option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <Field label="التاريخ"><input style={INPUT} type="date" value={form.date||""} onChange={e=>setF("date",e.target.value)} /></Field>
          <div style={{ display:"flex",gap:8,justifyContent:"flex-end",marginTop:"0.5rem" }}>
            <button style={BTN("ghost")} onClick={closeModal}>إلغاء</button>
            <button style={BTN()} onClick={saveSale}>حفظ</button>
          </div>
        </Modal>
      )}
    </div>
  );

  // ── Expenses ──────────────────────────────────────────────────────────
  const saveExpense = () => {
    const e = { ...form, amount:+form.amount, id:editItem?editItem.id:Date.now() };
    if (editItem) setExpenses(es => es.map(x => x.id === editItem.id ? e : x));
    else setExpenses(es => [...es, e]);
    closeModal();
  };

  const renderExpenses = () => (
    <div>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem" }}>
        <h2 style={{ fontSize:20,fontWeight:700,color:"var(--text)",margin:0 }}>المصروفات</h2>
        <button style={BTN()} onClick={()=>{ setForm({ type:"إعلانات",amount:"",note:"",date:new Date().toISOString().slice(0,10) }); setEditItem(null); setModal("expense"); }}>+ إضافة مصروف</button>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10,marginBottom:"1.5rem" }}>
        {expenseByType.map((e,i) => (
          <StatCard key={e.name} label={e.name} value={fmt(e.value)+" ج"} icon={["📢","🚚","📦","🚗","🔧"][i%5]} color={PIE_COLORS[i%6]} />
        ))}
      </div>
      <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)",marginBottom:"1.5rem" }}>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={expenseByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
              {expenseByType.map((_, i) => <Cell key={i} fill={PIE_COLORS[i%6]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
        <thead>
          <tr style={{ background:"var(--bg-hover)" }}>
            {["النوع","المبلغ","البيان","التاريخ","إجراءات"].map(h=>(
              <th key={h} style={{ padding:"10px 14px",textAlign:"right",fontWeight:600,color:"var(--text-muted)",borderBottom:"1px solid var(--border)" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {expenses.map(e=>(
            <tr key={e.id} style={{ borderBottom:"1px solid var(--border)" }}>
              <td style={{ padding:"10px 14px" }}><Badge label={e.type} color="#6366f1" /></td>
              <td style={{ padding:"10px 14px",color:"#ef4444",fontWeight:600 }}>{fmt(e.amount)} ج</td>
              <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{e.note}</td>
              <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{e.date}</td>
              <td style={{ padding:"10px 14px",display:"flex",gap:6 }}>
                <button style={{ ...BTN("ghost"),padding:"6px 12px",fontSize:12 }} onClick={()=>{ setForm({...e}); setEditItem(e); setModal("expense"); }}>تعديل</button>
                <button style={{ ...BTN("danger"),padding:"6px 12px",fontSize:12 }} onClick={()=>setExpenses(es=>es.filter(x=>x.id!==e.id))}>حذف</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modal === "expense" && (
        <Modal title={editItem?"تعديل مصروف":"إضافة مصروف"} onClose={closeModal}>
          <Field label="نوع المصروف">
            <select style={INPUT} value={form.type||""} onChange={e=>setF("type",e.target.value)}>
              {["إعلانات","شحن","تغليف","نقل","متنوع"].map(t=><option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="المبلغ (ج)"><input style={INPUT} type="number" value={form.amount||""} onChange={e=>setF("amount",e.target.value)} /></Field>
          <Field label="البيان"><input style={INPUT} value={form.note||""} onChange={e=>setF("note",e.target.value)} /></Field>
          <Field label="التاريخ"><input style={INPUT} type="date" value={form.date||""} onChange={e=>setF("date",e.target.value)} /></Field>
          <div style={{ display:"flex",gap:8,justifyContent:"flex-end" }}>
            <button style={BTN("ghost")} onClick={closeModal}>إلغاء</button>
            <button style={BTN()} onClick={saveExpense}>حفظ</button>
          </div>
        </Modal>
      )}
    </div>
  );

  // ── Vodafone ──────────────────────────────────────────────────────────
  const totalIn = vodafone.filter(v=>v.type==="وارد").reduce((a,v)=>a+v.amount,0);
  const totalOut = vodafone.filter(v=>v.type==="صادر").reduce((a,v)=>a+v.amount,0);

  const renderVodafone = () => (
    <div>
      <h2 style={{ fontSize:20,fontWeight:700,color:"var(--text)",marginBottom:"1.5rem" }}>فودافون كاش</h2>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:"1.5rem" }}>
        <StatCard label="إجمالي الوارد" value={fmt(totalIn)+" ج"} icon="⬇️" color="#10b981" />
        <StatCard label="إجمالي الصادر" value={fmt(totalOut)+" ج"} icon="⬆️" color="#ef4444" />
        <StatCard label="الرصيد الصافي" value={fmt(totalIn-totalOut)+" ج"} icon="💳" color="#6366f1" />
      </div>
      <div style={{ display:"flex",justifyContent:"flex-end",marginBottom:"1rem" }}>
        <button style={BTN()} onClick={()=>{ setForm({ type:"وارد",amount:"",from:"",note:"",date:new Date().toISOString().slice(0,10),orderId:"" }); setModal("vodafone"); }}>+ إضافة معاملة</button>
      </div>
      <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
        <thead>
          <tr style={{ background:"var(--bg-hover)" }}>
            {["النوع","المبلغ","من/إلى","البيان","رقم الطلب","التاريخ"].map(h=>(
              <th key={h} style={{ padding:"10px 14px",textAlign:"right",fontWeight:600,color:"var(--text-muted)",borderBottom:"1px solid var(--border)" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {vodafone.map(v=>(
            <tr key={v.id} style={{ borderBottom:"1px solid var(--border)" }}>
              <td style={{ padding:"10px 14px" }}><Badge label={v.type} color={v.type==="وارد"?"#10b981":"#ef4444"} /></td>
              <td style={{ padding:"10px 14px",fontWeight:700,color:v.type==="وارد"?"#10b981":"#ef4444" }}>{v.type==="وارد"?"+":"-"}{fmt(v.amount)} ج</td>
              <td style={{ padding:"10px 14px",color:"var(--text)" }}>{v.from}</td>
              <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{v.note}</td>
              <td style={{ padding:"10px 14px",color:"var(--accent)" }}>{v.orderId?"#"+v.orderId:"—"}</td>
              <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{v.date}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {modal === "vodafone" && (
        <Modal title="إضافة معاملة" onClose={closeModal}>
          <Field label="نوع المعاملة">
            <select style={INPUT} value={form.type||"وارد"} onChange={e=>setF("type",e.target.value)}>
              <option>وارد</option><option>صادر</option>
            </select>
          </Field>
          <Field label="المبلغ (ج)"><input style={INPUT} type="number" value={form.amount||""} onChange={e=>setF("amount",e.target.value)} /></Field>
          <Field label="من / إلى"><input style={INPUT} value={form.from||""} onChange={e=>setF("from",e.target.value)} /></Field>
          <Field label="البيان"><input style={INPUT} value={form.note||""} onChange={e=>setF("note",e.target.value)} /></Field>
          <Field label="رقم الطلب (اختياري)">
            <select style={INPUT} value={form.orderId||""} onChange={e=>setF("orderId",e.target.value)}>
              <option value="">بدون ربط</option>
              {sales.map(s=><option key={s.id} value={s.id}>#{s.id} — {s.customer}</option>)}
            </select>
          </Field>
          <Field label="التاريخ"><input style={INPUT} type="date" value={form.date||""} onChange={e=>setF("date",e.target.value)} /></Field>
          <div style={{ display:"flex",gap:8,justifyContent:"flex-end" }}>
            <button style={BTN("ghost")} onClick={closeModal}>إلغاء</button>
            <button style={BTN()} onClick={()=>{ setVodafone(vs=>[...vs,{ ...form,amount:+form.amount,orderId:form.orderId||null,id:Date.now() }]); closeModal(); }}>حفظ</button>
          </div>
        </Modal>
      )}
    </div>
  );

  // ── Returns ───────────────────────────────────────────────────────────
  const renderReturns = () => (
    <div>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem" }}>
        <h2 style={{ fontSize:20,fontWeight:700,color:"var(--text)",margin:0 }}>المرتجعات</h2>
        <button style={BTN()} onClick={()=>{ setForm({ orderId:"",customer:"",product:"",qty:1,reason:"",loss:"",date:new Date().toISOString().slice(0,10) }); setModal("return"); }}>+ إضافة مرتجع</button>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:"1.5rem" }}>
        <StatCard label="عدد المرتجعات" value={returns.length} icon="↩️" color="#ef4444" />
        <StatCard label="إجمالي الخسائر" value={fmt(returnLoss)+" ج"} icon="💸" color="#ef4444" />
      </div>
      <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
        <thead>
          <tr style={{ background:"var(--bg-hover)" }}>
            {["رقم الطلب","العميل","المنتج","الكمية","سبب الإرجاع","الخسارة","التاريخ"].map(h=>(
              <th key={h} style={{ padding:"10px 14px",textAlign:"right",fontWeight:600,color:"var(--text-muted)",borderBottom:"1px solid var(--border)" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {returns.map(r=>(
            <tr key={r.id} style={{ borderBottom:"1px solid var(--border)" }}>
              <td style={{ padding:"10px 14px",color:"var(--accent)",fontWeight:600 }}>#{r.orderId}</td>
              <td style={{ padding:"10px 14px",color:"var(--text)" }}>{r.customer}</td>
              <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{r.product}</td>
              <td style={{ padding:"10px 14px",color:"var(--text)" }}>{r.qty}</td>
              <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{r.reason}</td>
              <td style={{ padding:"10px 14px",color:"#ef4444",fontWeight:700 }}>{fmt(r.loss)} ج</td>
              <td style={{ padding:"10px 14px",color:"var(--text-muted)" }}>{r.date}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {modal === "return" && (
        <Modal title="إضافة مرتجع" onClose={closeModal}>
          <Field label="رقم الطلب">
            <select style={INPUT} value={form.orderId||""} onChange={e=>{ const s=sales.find(x=>x.id===+e.target.value); setForm(f=>({ ...f,orderId:e.target.value,customer:s?.customer||"",product:s?.productName||"" })); }}>
              <option value="">اختر الطلب</option>
              {sales.map(s=><option key={s.id} value={s.id}>#{s.id} — {s.customer}</option>)}
            </select>
          </Field>
          <Field label="العميل"><input style={INPUT} value={form.customer||""} onChange={e=>setF("customer",e.target.value)} /></Field>
          <Field label="المنتج"><input style={INPUT} value={form.product||""} onChange={e=>setF("product",e.target.value)} /></Field>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Field label="الكمية"><input style={INPUT} type="number" value={form.qty||1} onChange={e=>setF("qty",e.target.value)} /></Field>
            <Field label="الخسارة (ج)"><input style={INPUT} type="number" value={form.loss||""} onChange={e=>setF("loss",e.target.value)} /></Field>
          </div>
          <Field label="سبب الإرجاع"><input style={INPUT} value={form.reason||""} onChange={e=>setF("reason",e.target.value)} /></Field>
          <Field label="التاريخ"><input style={INPUT} type="date" value={form.date||""} onChange={e=>setF("date",e.target.value)} /></Field>
          <div style={{ display:"flex",gap:8,justifyContent:"flex-end" }}>
            <button style={BTN("ghost")} onClick={closeModal}>إلغاء</button>
            <button style={BTN()} onClick={()=>{ setReturns(rs=>[...rs,{ ...form,qty:+form.qty,loss:+form.loss,id:Date.now() }]); closeModal(); }}>حفظ</button>
          </div>
        </Modal>
      )}
    </div>
  );

  // ── Reports ───────────────────────────────────────────────────────────
  const renderReports = () => {
    const profitData = products.map(p => {
      const sold = sales.filter(s=>s.product===p.id && s.status!=="مرتجع").reduce((a,s)=>a+s.qty,0);
      return { name:p.name, ربح:(p.sellingPrice-p.purchasePrice)*sold };
    }).sort((a,b)=>b.ربح-a.ربح).slice(0,6);

    return (
      <div>
        <h2 style={{ fontSize:20,fontWeight:700,color:"var(--text)",marginBottom:"1.5rem" }}>التقارير والتحليلات</h2>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16,marginBottom:"2rem" }}>
          <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)" }}>
            <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",margin:"0 0 1rem" }}>أرباح المنتجات</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={profitData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={dark?"#334155":"#e2e8f0"} />
                <XAxis type="number" tick={{ fontSize:10,fill:"var(--text-muted)" }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize:9,fill:"var(--text-muted)" }} width={100} />
                <Tooltip />
                <Bar dataKey="ربح" fill="#10b981" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)" }}>
            <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",margin:"0 0 1rem" }}>تحليل المصروفات</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={expenseByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent })=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {expenseByType.map((_,i)=><Cell key={i} fill={PIE_COLORS[i%6]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)",marginBottom:"1.5rem" }}>
          <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",margin:"0 0 1rem" }}>الأرباح الشهرية على مدار العام</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MONTHLY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke={dark?"#334155":"#e2e8f0"} />
              <XAxis dataKey="name" tick={{ fontSize:10,fill:"var(--text-muted)" }} />
              <YAxis tick={{ fontSize:10,fill:"var(--text-muted)" }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="مبيعات" fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="أرباح" fill="#10b981" radius={[4,4,0,0]} />
              <Bar dataKey="مرتجعات" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background:"var(--bg-card)",borderRadius:12,padding:"1.25rem",border:"1px solid var(--border)" }}>
          <h3 style={{ fontSize:15,fontWeight:600,color:"var(--text)",margin:"0 0 1rem" }}>تقرير المخزون</h3>
          <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
            <thead>
              <tr style={{ background:"var(--bg-hover)" }}>
                {["المنتج","المخزون","قيمة المخزون","الربح المتوقع","الحالة"].map(h=>(
                  <th key={h} style={{ padding:"10px 14px",textAlign:"right",fontWeight:600,color:"var(--text-muted)",borderBottom:"1px solid var(--border)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map(p=>(
                <tr key={p.id} style={{ borderBottom:"1px solid var(--border)" }}>
                  <td style={{ padding:"10px 14px",color:"var(--text)",fontWeight:500 }}>{p.name}</td>
                  <td style={{ padding:"10px 14px",color:"var(--text)" }}>{p.stock}</td>
                  <td style={{ padding:"10px 14px",color:"var(--text)" }}>{fmt(p.stock*p.purchasePrice)} ج</td>
                  <td style={{ padding:"10px 14px",color:"#10b981",fontWeight:600 }}>{fmt(p.stock*(p.sellingPrice-p.purchasePrice))} ج</td>
                  <td style={{ padding:"10px 14px" }}><Badge label={p.stock<=p.alertAt?"منخفض":"جيد"} color={p.stock<=p.alertAt?"#ef4444":"#10b981"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const PANELS = { dashboard:renderDashboard, products:renderProducts, sales:renderSales, expenses:renderExpenses, vodafone:renderVodafone, returns:renderReturns, reports:renderReports };

  // ── Layout ────────────────────────────────────────────────────────────
  return (
    <div style={{ ...theme, direction:"rtl", fontFamily:"'Cairo', 'Tajawal', 'IBM Plex Arabic', Tahoma, sans-serif", minHeight:"100vh", background:"var(--bg)", display:"flex" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #6366f133; border-radius: 3px; }
        input,select,textarea { outline: none; }
        input:focus,select:focus { border-color: #6366f1 !important; }
        button:hover { opacity: 0.88; }
      `}</style>

      {/* Sidebar */}
      <div style={{ width:230,background:"var(--sidebar)",minHeight:"100vh",display:"flex",flexDirection:"column",padding:"0",position:"sticky",top:0,flexShrink:0 }}>
        <div style={{ padding:"1.5rem 1.25rem",borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontSize:16,fontWeight:700,color:"#fff",lineHeight:1.3 }}>💄 جمال هول</div>
          <div style={{ fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:2 }}>إدارة الجملة التجمالية</div>
        </div>
        <nav style={{ flex:1,padding:"0.75rem 0" }}>
          {NAV.map(n => (
            <button key={n.id} onClick={()=>setTab(n.id)} style={{ width:"100%",textAlign:"right",padding:"11px 1.25rem",background:tab===n.id?"rgba(99,102,241,0.25)":"none",border:"none",borderRight:tab===n.id?"3px solid #6366f1":"3px solid transparent",color:tab===n.id?"#a5b4fc":"rgba(255,255,255,0.6)",fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",gap:10,transition:"all .15s",fontFamily:"inherit",fontWeight:tab===n.id?600:400 }}>
              <span style={{ fontSize:16 }}>{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div style={{ padding:"1rem 1.25rem",borderTop:"1px solid rgba(255,255,255,0.08)" }}>
          <button onClick={()=>setDark(d=>!d)} style={{ width:"100%",padding:"9px",borderRadius:8,border:"1px solid rgba(255,255,255,0.15)",background:"rgba(255,255,255,0.05)",color:"rgba(255,255,255,0.7)",cursor:"pointer",fontSize:13,fontFamily:"inherit" }}>
            {dark?"☀️ الوضع النهاري":"🌙 الوضع الليلي"}
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1,overflow:"auto",padding:"1.75rem",minWidth:0 }}>
        {(PANELS[tab] || renderDashboard)()}
      </div>
    </div>
  );
}
