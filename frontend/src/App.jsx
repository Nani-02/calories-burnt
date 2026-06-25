import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, Legend
} from 'recharts';
import { Flame, Activity, Clock, HeartPulse, History, TrendingUp, Calendar, Zap } from 'lucide-react';
import './index.css';

function App() {
  const [formData, setFormData] = useState({
    Gender: 0,
    Age: 25,
    Height: 170,
    Weight: 65,
    Duration: 30,
    Heart_Rate: 120,
    Body_Temp: 38.5,
    Resting_Heart_Rate: 65,
    Workout_Intensity: 5
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  // Load history from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem('workout_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (dataObj, calories) => {
    const newEntry = {
      id: Date.now(),
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...dataObj,
      Calories: calories
    };
    const updatedHistory = [newEntry, ...history].slice(0, 5); // Keep last 5
    setHistory(updatedHistory);
    localStorage.setItem('workout_history', JSON.stringify(updatedHistory));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: Number(value)
    }));
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Prediction API failed. Ensure backend is running.');

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setResult(data.calories_burnt);
      saveToHistory(formData, data.calories_burnt);

    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Generate Trajectory Data
  const getTrajectoryData = () => {
    if (!result || !formData.Duration) return [];
    
    // Simulate cumulative burn linearly over duration
    const points = [];
    const segments = 5;
    for (let i = 0; i <= segments; i++) {
       const ratio = i / segments;
       // Added a slight curve effect by applying a power curve for more realism
       const calRatio = Math.pow(ratio, 1.2); 
       points.push({
          time: `${Math.round(formData.Duration * ratio)}m`,
          calories: Math.round(result * calRatio)
       });
    }
    return points;
  };

  // Trajectory Chart Custom Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#1e1e24', border: '1px solid #333', padding: '10px', borderRadius: '8px' }}>
          <p style={{ color: '#aaa', margin: 0, fontSize: '0.8rem' }}>At {label}:</p>
          <p style={{ color: '#ff5e3a', margin: 0, fontWeight: 'bold' }}>{payload[0].value} kcal burnt</p>
        </div>
      );
    }
    return null;
  };

  // Format History Data for Bar Chart
  const getComparisonData = () => {
      // reverse it to show chronologically
      return [...history].reverse().map((item, idx) => ({
          name: `W-${idx + 1}`,
          Calories: Math.round(item.Calories),
          Duration: item.Duration
      }));
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Calories Burnt <span>Prediction</span></h1>
        <p>Premium AI-Powered Metabolic Analysis Engine</p>
      </header>

      {/* Main Predictor Block */}
      <main className="app-grid">
        <section className="card highlight">
          <h2 className="card-title"><Activity size={20} color="var(--primary)" /> Workout Metrics Setup</h2>
          <form onSubmit={handlePredict} className="form-grid">
            
            <div className="input-group">
              <label>Biological Gender</label>
              <select name="Gender" className="input-control" value={formData.Gender} onChange={handleInputChange}>
                <option value={0}>Female</option>
                <option value={1}>Male</option>
              </select>
            </div>

            <div className="input-group">
              <label>Age (Years)</label>
              <input type="number" name="Age" className="input-control" min={10} max={100} value={formData.Age} onChange={handleInputChange} required />
            </div>

            <div className="input-group">
              <label>Height (cm)</label>
              <input type="number" name="Height" className="input-control" min={100} max={250} value={formData.Height} onChange={handleInputChange} required />
            </div>

            <div className="input-group">
              <label>Weight (kg)</label>
              <input type="number" name="Weight" className="input-control" min={20} max={200} value={formData.Weight} onChange={handleInputChange} required />
            </div>

            <div className="input-group full-width">
              <label>Exercise Duration (Minutes)</label>
              <input type="range" name="Duration" min={1} max={180} value={formData.Duration} onChange={handleInputChange} />
              <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '0.3rem', color: 'var(--text-secondary)', fontSize: '0.85rem'}}>
                 <span>1m</span>
                 <span style={{color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem'}}>{formData.Duration} mins</span>
                 <span>180m</span>
              </div>
            </div>

            <div className="input-group">
              <label>Avg Heart Rate (BPM)</label>
              <input type="number" name="Heart_Rate" className="input-control" min={60} max={220} value={formData.Heart_Rate} onChange={handleInputChange} required />
            </div>

            <div className="input-group">
              <label>Body Temp (°C)</label>
              <input type="number" name="Body_Temp" className="input-control" step="0.1" min={35} max={42} value={formData.Body_Temp} onChange={handleInputChange} required />
            </div>

            <div className="input-group">
              <label>Resting HR (BPM)</label>
              <input type="number" name="Resting_Heart_Rate" className="input-control" min={40} max={120} value={formData.Resting_Heart_Rate} onChange={handleInputChange} required />
            </div>

            <div className="input-group full-width">
              <label>Workout Intensity (1-10)</label>
              <input type="range" name="Workout_Intensity" min={1} max={10} value={formData.Workout_Intensity} onChange={handleInputChange} />
              <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '0.3rem', color: 'var(--text-secondary)', fontSize: '0.85rem'}}>
                 <span>Low</span>
                 <span style={{color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem'}}>Level {formData.Workout_Intensity}</span>
                 <span>Max</span>
              </div>
            </div>

            {error && <div style={{gridColumn: '1 / -1', color: '#ff451a', background: 'rgba(255, 69, 26, 0.1)', padding: '1rem', borderRadius: '8px'}}>{error}</div>}

            <button type="submit" className="submit-btn" disabled={loading}>
              <Zap size={18} fill="currentColor" /> {loading ? "Analyzing Models..." : "Predict Metabolic Burn"}
            </button>
          </form>
        </section>

        <section className="card result-card">
          {loading ? (
             <div className="loading-spinner"></div>
          ) : result !== null ? (
            <>
              <div className="fire-icon fire-active">
                 <Flame size={48} />
              </div>
              <div>
                <div className="result-value">{(result).toFixed(1)}</div>
                <div className="result-label">Total Kcal Burnt</div>
              </div>

              <div className="metrics-row">
                 <div className="metric-pill">
                    <span className="label">Intensity Level</span>
                    <span className="value" style={{color: formData.Heart_Rate > 150 ? '#ff5e3a' : 'inherit'}}>
                       {formData.Heart_Rate > 150 ? 'High' : formData.Heart_Rate > 110 ? 'Medium' : 'Low'}
                    </span>
                 </div>
                 <div className="metric-pill">
                    <span className="label">Burn Rate</span>
                    <span className="value">{(result / formData.Duration).toFixed(1)} /min</span>
                 </div>
              </div>
            </>
          ) : (
             <>
               <div className="fire-icon"><Flame size={48} /></div>
               <p className="result-placeholder">Configure your latest workout metrics and request a computation to view total calorie consumption.</p>
             </>
          )}
        </section>
      </main>

      {/* Analytics Dashboard Grid */}
      <div className="dashboard-grid">
         {/* Chart 1: Output Trajectory */}
         <section className="card">
             <h2 className="card-title"><TrendingUp size={20} color="var(--primary)" /> Workout Trajectory</h2>
             {result ? (
                <div className="chart-container">
                   <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={getTrajectoryData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                       <defs>
                         <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#ff5e3a" stopOpacity={0.4}/>
                           <stop offset="95%" stopColor="#ff5e3a" stopOpacity={0}/>
                         </linearGradient>
                       </defs>
                       <XAxis dataKey="time" stroke="#555" tick={{fill: '#888', fontSize: 12}} />
                       <YAxis stroke="#555" tick={{fill: '#888', fontSize: 12}} />
                       <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                       <RechartsTooltip content={<CustomTooltip />} />
                       <Area type="monotone" dataKey="calories" stroke="#ff5e3a" strokeWidth={3} fillOpacity={1} fill="url(#colorCal)" />
                     </AreaChart>
                   </ResponsiveContainer>
                </div>
             ) : (
                <div style={{height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)'}}>
                   Awaiting prediction to display trajectory plot.
                </div>
             )}
         </section>

         {/* Chart 2: Recent History & Comparison */}
         <section className="card">
             <h2 className="card-title"><History size={20} color="var(--primary)" /> Recent Sessions History</h2>
             {history.length > 0 ? (
                <div>
                   <div style={{height: '180px', marginBottom: '1rem'}}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getComparisonData()} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                          <XAxis dataKey="name" stroke="#555" tick={{fill: '#888', fontSize: 12}} />
                          <YAxis stroke="#555" tick={{fill: '#888', fontSize: 12}} />
                          <RechartsTooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{background: '#1e1e24', border: '1px solid #333', borderRadius: '8px', color: '#fff'}} itemStyle={{color: '#ff5e3a', fontWeight: 'bold'}} />
                          <Bar dataKey="Calories" fill="#ff5e3a" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                   </div>
                   <div className="history-list">
                      {history.slice(0,3).map((item, idx) => (
                         <div key={item.id} className="history-item">
                            <div className="history-info">
                               <span className="history-date"><Calendar size={12} style={{display:'inline', marginRight:'4px'}}/>{item.date}</span>
                               <div className="history-context">
                                  <span><Clock size={14} /> {item.Duration}m</span>
                                  <span><HeartPulse size={14} /> {item.Heart_Rate} bpm</span>
                               </div>
                            </div>
                            <div className="history-cal">
                               {item.Calories.toFixed(0)} <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>kcal</span>
                            </div>
                         </div>
                      ))}
                   </div>
                </div>
             ) : (
                <div style={{height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)'}}>
                   No history available. Run a prediction to save data!
                </div>
             )}
         </section>
      </div>
    </div>
  );
}

export default App;
