import { useState, useCallback, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Upload, FileSpreadsheet, CheckCircle, AlertTriangle, Wrench, Download, MessageSquare, LogOut, Shield, X, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';

const PIE_COLORS = ['#10b981','#3b82f6','#f59e0b','#64748b'];

function Sidebar({ active }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = [
    { id:'upload', label:'Upload & Validate', icon:<Upload size={18}/> },
    { id:'correct', label:'Auto Correct', icon:<Wrench size={18}/> },
    { id:'download', label:'Download', icon:<Download size={18}/> },
    { id:'feedback', label:'Feedback', icon:<MessageSquare size={18}/> },
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-logo"><FileSpreadsheet size={24}/><span>SheetFix</span></div>
      <nav className="sidebar-nav">
        {items.map(i=>(
          <button key={i.id} className={`nav-item ${active===i.id?'active':''}`}
            onClick={()=>navigate(`/dashboard?tab=${i.id}`)}>
            {i.icon}{i.label}
          </button>
        ))}
        {user?.role==='admin' && (
          <Link to="/admin" className="nav-item admin-link"><Shield size={18}/>Admin Panel</Link>
        )}
      </nav>
      <div className="sidebar-user">
        <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
        <div className="user-info">
          <span className="user-name">{user?.first_name || user?.username}</span>
          <span className="user-role">{user?.role}</span>
        </div>
        <button className="logout-btn" onClick={()=>{ logout(); navigate('/login'); }} title="Logout">
          <LogOut size={16}/>
        </button>
      </div>
    </aside>
  );
}

function PieChartCard({ data }) {
  if (!data) return null;
  const chartData = [
    { name:'Clean', value: data.clean, icon:'✓' },
    { name:'Auto-Fixable', value: data.auto_fixable, icon:'⚡' },
    { name:'Flagged', value: data.flagged_only, icon:'!' },
    { name:'Missing', value: data.missing, icon:'—' },
  ].filter(d => d.value > 0);

  const total = chartData.reduce((s,d)=>s+d.value,0);
  
  // Calculate minimum angle for visibility (at least 3 degrees)
  const minAngle = 3;
  const adjustedData = chartData.map(d => {
    const percentage = (d.value / total) * 100;
    const angle = (percentage / 100) * 360;
    return {
      ...d,
      displayValue: angle < minAngle ? (total * minAngle / 360) : d.value,
      actualValue: d.value
    };
  });

  return (
    <div className="pie-card-modern">
      <h3>Data Quality Overview</h3>
      <div className="pie-layout">
        <div className="pie-visual">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie 
                data={adjustedData} 
                cx="50%" 
                cy="50%" 
                outerRadius={85} 
                innerRadius={55}
                dataKey="displayValue"
                paddingAngle={1}
                animationBegin={0}
                animationDuration={600}
                minAngle={3}
              >
                {adjustedData.map((_,i)=><Cell key={i} fill={PIE_COLORS[i]} stroke="var(--bg)" strokeWidth={2}/>)}
              </Pie>
              <Tooltip 
                formatter={(v,name,props)=>{
                  const actual = props.payload.actualValue;
                  const percent = ((actual/total)*100).toFixed(1);
                  return [`${actual} cells (${percent}%)`, props.payload.name];
                }} 
                contentStyle={{
                  background: 'var(--bg2)',
                  border: '1px solid var(--border)',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  boxShadow: 'var(--shadow)',
                  fontSize: '12px',
                  fontWeight: '500'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-center">
            <div className="pie-total-num">{total}</div>
            <div className="pie-total-txt">total cells</div>
          </div>
        </div>
        <div className="pie-legend">
          {chartData.map((d,i)=>{
            const percent = ((d.value/total)*100).toFixed(1);
            return (
              <div key={i} className="legend-item" style={{'--item-color':PIE_COLORS[i]}}>
                <div className="legend-icon">{d.icon}</div>
                <div className="legend-content">
                  <div className="legend-top">
                    <span className="legend-name">{d.name}</span>
                    <span className="legend-percent">{percent}%</span>
                  </div>
                  <div className="legend-count">{d.value.toLocaleString()} cells</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function IssuesTable({ issues }) {
  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;
  
  const filtered = filter==='all' ? issues : issues.filter(i=>filter==='auto'?i.auto_safe:!i.auto_safe);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filtered.slice(startIndex, endIndex);
  
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };
  
  return (
    <div className="issues-section">
      <div className="issues-header">
        <h3>Issues Found ({issues.length})</h3>
        <div className="filter-tabs">
          {['all','auto','flag'].map(f=>(
            <button key={f} className={`filter-tab ${filter===f?'active':''}`} onClick={()=>handleFilterChange(f)}>
              {f==='all'?'All':f==='auto'?'Auto-Fixable':'Flagged Only'}
            </button>
          ))}
        </div>
      </div>
      <div className="table-wrap">
        <table className="issues-table">
          <thead><tr><th>Row</th><th>Column</th><th>Value</th><th>Issue</th><th>Suggestion</th><th>Safe</th></tr></thead>
          <tbody>
            {currentItems.length===0 ? (
              <tr><td colSpan={6} className="no-data">No issues in this category</td></tr>
            ) : currentItems.map((iss,i)=>(
              <tr key={i} className={iss.auto_safe?'row-auto':'row-flag'}>
                <td>{iss.row}</td>
                <td><span className="col-badge">{iss.column}</span></td>
                <td><code>{iss.value||'—'}</code></td>
                <td>{iss.issue}</td>
                <td>{iss.suggestion||'—'}</td>
                <td>{iss.auto_safe?<span className="badge-green">✓ Safe</span>:<span className="badge-red">Manual</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length > itemsPerPage && (
          <div className="pagination">
            <button 
              className="pagination-btn" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="pagination-info">
              Page {currentPage} of {totalPages} (Showing {startIndex + 1}-{Math.min(endIndex, filtered.length)} of {filtered.length})
            </span>
            <button 
              className="pagination-btn" 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function UploadTab({ uploadData, setUploadData }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onDrop = useCallback(async files => {
    const file = files[0]; if(!file) return;
    setError(''); setLoading(true);
    const fd = new FormData(); fd.append('file', file);
    try {
      const { data } = await api.post('/csv/upload/', fd);
      setUploadData({
        report: data.report,
        preview: data.preview,
        columns: data.columns,
        rowCount: data.row_count,
        fileName: file.name
      });
    } catch(e) { setError(e.response?.data?.error || 'Upload failed'); }
    finally { setLoading(false); }
  }, [setUploadData]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: {'text/csv':[], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':[], 'application/vnd.ms-excel':[]}, multiple:false });

  return (
    <div className="tab-content">
      <h2>Upload & Validate</h2>
      <p className="tab-desc">Upload your CSV or Excel file to detect data quality issues.</p>

      <div {...getRootProps()} className={`dropzone ${isDragActive?'drag-active':''} ${loading?'loading':''}`}>
        <input {...getInputProps()}/>
        {loading ? <><span className="spinner large"/><p>Analysing your file...</p></>
          : isDragActive ? <p>Drop it here!</p>
          : <><Upload size={40}/><p>Drag & drop a CSV / Excel file here</p><span>or click to browse</span></>}
      </div>

      {error && <div className="error-banner"><AlertTriangle size={16}/> {error}</div>}

      {uploadData && (
        <>
          <div className="summary-grid">
            {[
              {label:'Total Rows', value:uploadData.rowCount, color:'#6366f1'},
              {label:'Total Issues', value:uploadData.report.summary.total_issues, color:'#f59e0b'},
              {label:'Auto-Fixable', value:uploadData.report.summary.auto_fixable, color:'#22c55e'},
              {label:'Flagged Only', value:uploadData.report.summary.flagged_only, color:'#ef4444'},
              {label:'Missing Values', value:uploadData.report.summary.missing_values, color:'#94a3b8'},
            ].map(s=>(
              <div className="summary-card" key={s.label} style={{'--accent':s.color}}>
                <span className="summary-val" style={{color:s.color}}>{s.value}</span>
                <span className="summary-label">{s.label}</span>
              </div>
            ))}
          </div>

          <PieChartCard data={uploadData.report.pie_chart}/>

          <div className="col-types">
            <h3>Detected Column Types</h3>
            <div className="col-type-grid">
              {Object.entries(uploadData.report.summary.column_types).map(([col,type])=>(
                <div key={col} className="col-type-chip">
                  <span className="col-name">{col}</span>
                  <span className={`type-badge type-${type}`}>{type}</span>
                </div>
              ))}
            </div>
          </div>

          {uploadData.report.issues?.length > 0 && <IssuesTable issues={uploadData.report.issues}/>}

          {uploadData.preview && (
            <div className="preview-section">
              <h3>Preview (first 5 rows)</h3>
              <div className="table-wrap">
                <table className="preview-table">
                  <thead><tr>{uploadData.columns.map(c=><th key={c}>{c}</th>)}</tr></thead>
                  <tbody>{uploadData.preview.map((row,i)=><tr key={i}>{uploadData.columns.map(c=><td key={c}><div className="preview-cell">{row[c]??''}</div></td>)}</tr>)}</tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function CorrectTab({ correctData, setCorrectData }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fillRow, setFillRow] = useState(null);
  const [fillVal, setFillVal] = useState('');
  const [fillLoading, setFillLoading] = useState(false);
  const [correctionsPage, setCorrectionsPage] = useState(1);
  const correctionsPerPage = 50;

  const runCorrect = async () => {
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/csv/auto-correct/');
      setCorrectData(data);
      setCorrectionsPage(1);
    } catch(e) { setError(e.response?.data?.error || 'Auto-correct failed'); }
    finally { setLoading(false); }
  };

  const fillNull = async (rowIndex, column) => {
    setFillLoading(true);
    try {
      const { data } = await api.post('/csv/fill-null/', { row_index:rowIndex, column, value:fillVal });
      setCorrectData(r=>({...r, corrected_preview:data.updated_preview,
        null_rows:r.null_rows.filter(n=>!(n.row_index===rowIndex&&n.column===column)),
        total_null_rows: r.total_null_rows - 1}));
      setFillRow(null); setFillVal('');
    } catch(e) { alert(e.response?.data?.error || 'Fill failed'); }
    finally { setFillLoading(false); }
  };

  const paginatedCorrections = useMemo(() => {
    if (!correctData?.corrections) return [];
    const start = (correctionsPage - 1) * correctionsPerPage;
    return correctData.corrections.slice(start, start + correctionsPerPage);
  }, [correctData?.corrections, correctionsPage]);

  const totalCorrectionPages = correctData?.corrections ? Math.ceil(correctData.corrections.length / correctionsPerPage) : 0;

  return (
    <div className="tab-content">
      <h2>Auto Correct</h2>
      <p className="tab-desc">Apply safe, high-confidence corrections. Phone numbers, names and IDs are never touched.</p>

      <button className="btn-primary" onClick={runCorrect} disabled={loading}>
        {loading ? <><span className="spinner"/>Correcting...</> : <><Wrench size={16}/>Run Auto Correct</>}
      </button>

      {error && <div className="error-banner"><AlertTriangle size={16}/> {error}</div>}

      {correctData && (
        <>
          <div className="summary-grid">
            {[
              {label:'Corrections Applied', value:correctData.corrections?.length||0, color:'#22c55e'},
              {label:'Remaining Nulls', value:correctData.total_null_rows, color:'#f59e0b'},
              {label:'Total Rows', value:correctData.total_rows, color:'#6366f1'},
            ].map(s=>(
              <div className="summary-card" key={s.label} style={{'--accent':s.color}}>
                <span className="summary-val" style={{color:s.color}}>{s.value}</span>
                <span className="summary-label">{s.label}</span>
              </div>
            ))}
          </div>

          {correctData.corrections?.length > 0 && (
            <div className="corrections-list">
              <h3>Corrections Applied ({correctData.corrections.length})</h3>
              <div className="table-wrap">
                <table className="issues-table">
                  <thead><tr><th>Row</th><th>Column</th><th>Original</th><th>Corrected</th><th>Reason</th></tr></thead>
                  <tbody>{paginatedCorrections.map((c,i)=>(
                    <tr key={i} className="row-auto">
                      <td>{c.row}</td>
                      <td><span className="col-badge">{c.column}</span></td>
                      <td><code>{c.original}</code></td>
                      <td><code className="green-code">{c.corrected}</code></td>
                      <td>{c.reason}</td>
                    </tr>
                  ))}</tbody>
                </table>
                {totalCorrectionPages > 1 && (
                  <div className="pagination">
                    <button 
                      className="pagination-btn" 
                      onClick={() => setCorrectionsPage(p => Math.max(1, p - 1))} 
                      disabled={correctionsPage === 1}
                    >
                      Previous
                    </button>
                    <span className="pagination-info">
                      Page {correctionsPage} of {totalCorrectionPages}
                    </span>
                    <button 
                      className="pagination-btn" 
                      onClick={() => setCorrectionsPage(p => Math.min(totalCorrectionPages, p + 1))} 
                      disabled={correctionsPage === totalCorrectionPages}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {correctData.null_rows?.length > 0 && (
            <div className="null-section">
              <h3>Remaining Empty Cells ({correctData.total_null_rows})</h3>
              <p className="tab-desc">Click a cell to fill it manually.</p>
              <div className="table-wrap">
                <table className="issues-table">
                  <thead><tr><th>Row</th><th>Column</th><th>Action</th></tr></thead>
                  <tbody>{correctData.null_rows.slice(0, 50).map((n,i)=>(
                    <tr key={i}>
                      <td>{n.row_index+1}</td>
                      <td><span className="col-badge">{n.column}</span></td>
                      <td>
                        {fillRow===i ? (
                          <div className="inline-fill">
                            <input value={fillVal} onChange={e=>setFillVal(e.target.value)} placeholder="Enter value" autoFocus/>
                            <button className="btn-sm-green" onClick={()=>fillNull(n.row_index,n.column)} disabled={fillLoading}>Save</button>
                            <button className="btn-sm-gray" onClick={()=>setFillRow(null)}>Cancel</button>
                          </div>
                        ) : (
                          <button className="btn-sm" onClick={()=>{setFillRow(i);setFillVal('');}}>Fill</button>
                        )}
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
                {correctData.null_rows.length > 50 && (
                  <p className="table-note">Showing first 50 of {correctData.total_null_rows} empty cells</p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function DownloadTab() {
  const [fmt, setFmt] = useState('csv');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const download = async () => {
    setLoading(true);
    setError('');
    try {
      const resp = await api.post('/csv/download/', { format:fmt }, { responseType:'blob' });
      
      // Check if response is actually an error (sometimes errors come as blob)
      if (resp.data.type === 'application/json') {
        const text = await resp.data.text();
        const errorData = JSON.parse(text);
        setError(errorData.error || 'Download failed');
        return;
      }
      
      const url = URL.createObjectURL(resp.data);
      const a = document.createElement('a'); 
      a.href = url;
      a.download = `corrected_data.${fmt}`; 
      a.click();
      URL.revokeObjectURL(url);
    } catch(e) { 
      console.error('Download error:', e);
      let errorMsg = 'Download failed. ';
      
      if (e.response?.status === 400) {
        // Try to read error from blob
        try {
          const text = await e.response.data.text();
          const errorData = JSON.parse(text);
          errorMsg = errorData.error || 'No data available. Please upload a file first.';
        } catch {
          errorMsg = 'No data available. Please upload a file first.';
        }
      } else if (e.response?.status === 401) {
        errorMsg = 'Session expired. Please login again.';
      } else {
        errorMsg = e.message || 'Download failed. Please try again.';
      }
      
      setError(errorMsg);
    }
    finally { setLoading(false); }
  };

  return (
    <div className="tab-content">
      <h2>Download Corrected File</h2>
      <p className="tab-desc">Download your corrected spreadsheet in your preferred format.</p>
      
      {error && <div className="error-banner"><AlertTriangle size={16}/> {error}</div>}
      
      <div className="download-card">
        <FileSpreadsheet size={48} className="dl-icon"/>
        <h3>Export your data</h3>
        <div className="fmt-select">
          {['csv','xlsx'].map(f=>(
            <label key={f} className={`fmt-option ${fmt===f?'active':''}`}>
              <input type="radio" value={f} checked={fmt===f} onChange={()=>setFmt(f)}/> .{f.toUpperCase()}
            </label>
          ))}
        </div>
        <button className="btn-primary" onClick={download} disabled={loading}>
          {loading ? <span className="spinner"/> : <><Download size={16}/>Download {fmt.toUpperCase()}</>}
        </button>
      </div>
    </div>
  );
}

function FeedbackTab() {
  const [form, setForm] = useState({ message:'', rating:5 });
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try {
      await api.post('/feedback/', form);
      setDone(true);
    } catch { alert('Failed to submit feedback'); }
    finally { setLoading(false); }
  };

  if(done) return (
    <div className="tab-content center-content">
      <CheckCircle size={64} color="#22c55e"/>
      <h2>Thank you!</h2>
      <p>Your feedback has been submitted.</p>
      <button className="btn-primary" onClick={()=>setDone(false)}>Send Another</button>
    </div>
  );

  return (
    <div className="tab-content">
      <h2>Send Feedback</h2>
      <p className="tab-desc">Help us improve SheetFix with your thoughts.</p>
      <form onSubmit={submit} className="feedback-form">
        <div className="field">
          <label>Rating</label>
          <div className="star-row">
            {[1,2,3,4,5].map(n=>(
              <button type="button" key={n} className={`star ${form.rating>=n?'active':''}`}
                onClick={()=>setForm(f=>({...f,rating:n}))}>★</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Message *</label>
          <textarea rows={5} value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))}
            placeholder="Tell us about your experience..." required/>
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <span className="spinner"/> : <><MessageSquare size={16}/>Submit Feedback</>}
        </button>
      </form>
    </div>
  );
}

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const { dark, toggle } = useTheme();
  const tab = searchParams.get('tab') || 'upload';
  
  // Shared state across tabs
  const [uploadData, setUploadData] = useState(null);
  const [correctData, setCorrectData] = useState(null);

  // Memoize tab components to prevent unnecessary re-renders
  const tabs = useMemo(() => ({
    upload:<UploadTab uploadData={uploadData} setUploadData={setUploadData}/>, 
    correct:<CorrectTab correctData={correctData} setCorrectData={setCorrectData}/>, 
    download:<DownloadTab/>, 
    feedback:<FeedbackTab/> 
  }), [uploadData, correctData]);

  return (
    <div className="app-layout">
      <Sidebar active={tab}/>
      <main className="main-content">
        <button className="theme-toggle-corner" onClick={toggle} title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
          {dark ? <Sun size={20}/> : <Moon size={20}/>}
        </button>
        {tabs[tab] || tabs.upload}
      </main>
    </div>
  );
}
